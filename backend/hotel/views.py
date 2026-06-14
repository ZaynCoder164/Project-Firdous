from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta

from accounts.permissions import IsSuperAdmin, IsManagerOrSuperAdmin
from .models import Room, RoomType, Booking, Payment, ManagerPermission, ContactMessage, SiteMedia, Gallery
from payments.models import Review
from django.utils.text import slugify
from .serializers import (
    RoomSerializer, RoomTypeSerializer, RoomTypeWriteSerializer,
    BookingSerializer, BookingListSerializer,
    PaymentSerializer, ManagerPermissionSerializer, ContactMessageSerializer,
    SiteMediaSerializer, GallerySerializer, GalleryUploadSerializer,
    ReviewSerializer, ReviewAdminSerializer,
)

User = get_user_model()


# ========== ROOM TYPES ==========

@api_view(['GET'])
@permission_classes([AllowAny])
def room_type_list(request):
    room_types = RoomType.objects.filter(is_active=True).prefetch_related('amenity_links__amenity', 'gallery')
    return Response(RoomTypeSerializer(room_types, many=True, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def room_type_detail(request, slug):
    try:
        room_type = RoomType.objects.get(slug=slug, is_active=True)
    except RoomType.DoesNotExist:
        return Response({'error': 'Room type not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response(RoomTypeSerializer(room_type, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def room_type_create(request):
    data = request.data.copy()
    if not data.get('slug') and data.get('name'):
        base = slugify(data['name'])
        slug = base
        counter = 1
        while RoomType.objects.filter(slug=slug).exists():
            slug = f"{base}-{counter}"
            counter += 1
        data['slug'] = slug
    serializer = RoomTypeWriteSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsSuperAdmin])
def room_type_update(request, slug):
    try:
        room_type = RoomType.objects.get(slug=slug)
    except RoomType.DoesNotExist:
        return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    serializer = RoomTypeWriteSerializer(room_type, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsSuperAdmin])
def room_type_delete(request, slug):
    try:
        room_type = RoomType.objects.get(slug=slug)
    except RoomType.DoesNotExist:
        return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    room_type.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ========== ROOMS ==========

@api_view(['GET'])
@permission_classes([AllowAny])
def room_list(request):
    rooms = (
        Room.objects
        .select_related('room_type')
        .prefetch_related('room_type__amenity_links__amenity', 'gallery')
        .all()
    )
    status_filter = request.query_params.get('status')
    room_type = request.query_params.get('room_type')
    room_type_id = request.query_params.get('room_type_id')
    if status_filter:
        rooms = rooms.filter(status=status_filter)
    if room_type:
        rooms = rooms.filter(room_type__type=room_type)
    if room_type_id:
        rooms = rooms.filter(room_type__id=room_type_id)
    return Response(RoomSerializer(rooms, many=True, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def room_detail(request, room_id):
    try:
        room = (
            Room.objects
            .select_related('room_type')
            .prefetch_related('room_type__amenity_links__amenity', 'gallery')
            .get(id=room_id)
        )
    except Room.DoesNotExist:
        return Response({'error': 'Room not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response(RoomSerializer(room, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def room_create(request):
    serializer = RoomSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsManagerOrSuperAdmin])
def room_update(request, room_id):
    try:
        room = Room.objects.select_related('room_type').prefetch_related('room_type__amenity_links__amenity', 'gallery').get(id=room_id)
    except Room.DoesNotExist:
        return Response({'error': 'Room not found.'}, status=status.HTTP_404_NOT_FOUND)
    serializer = RoomSerializer(room, data=request.data, partial=True, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsSuperAdmin])
def room_delete(request, room_id):
    try:
        room = Room.objects.get(id=room_id)
    except Room.DoesNotExist:
        return Response({'error': 'Room not found.'}, status=status.HTTP_404_NOT_FOUND)
    room.delete()
    return Response({'message': 'Room deleted.'}, status=status.HTTP_204_NO_CONTENT)


# ========== BOOKINGS ==========

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def booking_list(request):
    user = request.user
    if user.role == 'super_admin':
        bookings = Booking.objects.select_related('room__room_type', 'user').all()
    elif user.role == 'manager':
        has_perm = ManagerPermission.objects.filter(
            manager=user, permission='manage_bookings'
        ).exists()
        if has_perm:
            bookings = Booking.objects.select_related('room__room_type', 'user').all()
        else:
            bookings = Booking.objects.none()
    else:
        bookings = Booking.objects.select_related('room__room_type').filter(user=user)

    status_filter = request.query_params.get('status')
    if status_filter:
        bookings = bookings.filter(status=status_filter)

    return Response(BookingListSerializer(bookings, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def booking_create(request):
    serializer = BookingSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        booking = serializer.save()
        return Response(BookingListSerializer(booking).data, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def booking_update(request, booking_id):
    try:
        booking = Booking.objects.get(id=booking_id)
    except Booking.DoesNotExist:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    user = request.user
    if user.role == 'customer' and booking.user_id != user.id:
        return Response({'error': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)

    new_status = request.data.get('status')
    if new_status:
        booking.status = new_status
        booking.save()
    return Response(BookingListSerializer(booking).data)


# ========== PAYMENTS ==========

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def payment_list(request):
    user = request.user
    if user.role == 'super_admin':
        payments = Payment.objects.select_related('booking__room__room_type', 'user').all()
    elif user.role == 'manager':
        has_perm = ManagerPermission.objects.filter(
            manager=user, permission='view_reports'
        ).exists()
        if has_perm:
            payments = Payment.objects.select_related('booking__room__room_type', 'user').all()
        else:
            payments = Payment.objects.none()
    else:
        payments = Payment.objects.select_related('booking').filter(user=user)

    return Response(PaymentSerializer(payments, many=True).data)


# ========== MANAGER PERMISSIONS ==========

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def permission_list(request):
    user = request.user
    if user.role == 'super_admin':
        perms = ManagerPermission.objects.all()
    elif user.role == 'manager':
        perms = ManagerPermission.objects.filter(manager=user)
    else:
        perms = ManagerPermission.objects.none()
    return Response(ManagerPermissionSerializer(perms, many=True).data)


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def permission_set(request):
    """Bulk set permissions for a manager. Replaces all existing."""
    manager_id = request.data.get('manager_id')
    permissions = request.data.get('permissions', [])

    try:
        manager = User.objects.get(id=manager_id, role='manager')
    except User.DoesNotExist:
        return Response({'error': 'Manager not found.'}, status=status.HTTP_404_NOT_FOUND)

    ManagerPermission.objects.filter(manager=manager).delete()

    created = []
    for perm in permissions:
        obj = ManagerPermission.objects.create(
            manager=manager,
            permission=perm,
            granted_by=request.user,
        )
        created.append(obj)

    return Response(ManagerPermissionSerializer(created, many=True).data)


# ========== CONTACT MESSAGES ==========

@api_view(['POST'])
@permission_classes([AllowAny])
def contact_create(request):
    """Public: anyone can submit a contact/enquiry form."""
    serializer = ContactMessageSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'message': 'Message sent successfully.'}, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsManagerOrSuperAdmin])
def contact_list(request):
    """Admin: list all contact messages, filter by status."""
    messages = ContactMessage.objects.all()
    msg_status = request.query_params.get('status')
    if msg_status:
        messages = messages.filter(status=msg_status)
    return Response(ContactMessageSerializer(messages, many=True).data)


@api_view(['PUT'])
@permission_classes([IsManagerOrSuperAdmin])
def contact_update(request, contact_id):
    """Admin: update message status (new → replied → closed)."""
    try:
        message = ContactMessage.objects.get(id=contact_id)
    except ContactMessage.DoesNotExist:
        return Response({'error': 'Message not found.'}, status=status.HTTP_404_NOT_FOUND)
    new_status = request.data.get('status')
    if new_status in ('new', 'replied', 'closed'):
        message.status = new_status
        message.save()
    return Response(ContactMessageSerializer(message).data)


# ========== ANALYTICS ==========

@api_view(['GET'])
@permission_classes([IsManagerOrSuperAdmin])
def analytics(request):
    now = timezone.now()
    thirty_days_ago = now - timedelta(days=30)

    total_rooms = Room.objects.count()
    available_rooms = Room.objects.filter(status='available').count()
    total_bookings = Booking.objects.count()
    recent_bookings = Booking.objects.filter(created_at__gte=thirty_days_ago).count()

    total_revenue = Payment.objects.filter(
        status='success'
    ).aggregate(total=Sum('amount'))['total'] or 0

    monthly_revenue = Payment.objects.filter(
        status='success', created_at__gte=thirty_days_ago
    ).aggregate(total=Sum('amount'))['total'] or 0

    total_customers = User.objects.filter(role='customer').count()
    total_managers = User.objects.filter(role='manager').count()

    booking_by_status = dict(
        Booking.objects.values_list('status').annotate(count=Count('id')).values_list('status', 'count')
    )

    room_by_type = dict(
        Room.objects.values_list('room_type__type').annotate(count=Count('id')).values_list('room_type__type', 'count')
    )

    recent_bookings_list = BookingListSerializer(
        Booking.objects.select_related('room__room_type', 'user').order_by('-created_at')[:10],
        many=True,
    ).data

    return Response({
        'total_rooms': total_rooms,
        'available_rooms': available_rooms,
        'total_bookings': total_bookings,
        'recent_bookings_count': recent_bookings,
        'total_revenue': float(total_revenue),
        'monthly_revenue': float(monthly_revenue),
        'total_customers': total_customers,
        'total_managers': total_managers,
        'booking_by_status': booking_by_status,
        'room_by_type': room_by_type,
        'recent_bookings': recent_bookings_list,
    })


# ========== GALLERY (room images) ==========

@api_view(['GET', 'POST'])
def gallery_list(request):
    """
    GET  /api/gallery/              → list gallery images; filter by ?room_type_id=<uuid>
    POST /api/gallery/              → upload a new image for a room type (super_admin only)
    """
    if request.method == 'GET':
        qs = Gallery.objects.select_related('room').all()
        room_type_id = request.query_params.get('room_type_id')
        room_id = request.query_params.get('room_id')
        if room_type_id:
            qs = qs.filter(room_type_id=room_type_id)
        if room_id:
            qs = qs.filter(room_id=room_id)
        return Response(GalleryUploadSerializer(qs, many=True, context={'request': request}).data)

    if not request.user.is_authenticated or getattr(request.user, 'role', None) != 'super_admin':
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    serializer = GalleryUploadSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsSuperAdmin])
def gallery_delete(request, gallery_id):
    """DELETE /api/gallery/<id>/ — delete image file and record."""
    try:
        item = Gallery.objects.get(id=gallery_id)
    except Gallery.DoesNotExist:
        return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if item.image:
        item.image.delete(save=False)
    item.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ========== SITE MEDIA ==========

@api_view(['GET', 'POST'])
def site_media_list(request):
    """
    GET  /api/media/           → public list of active images (filter by ?category=hero|gallery)
    POST /api/media/           → upload a new image (super_admin only)
    """
    if request.method == 'GET':
        qs = SiteMedia.objects.filter(is_active=True)
        category = request.query_params.get('category')
        if category:
            qs = qs.filter(category=category)
        return Response(SiteMediaSerializer(qs, many=True, context={'request': request}).data)

    # POST — upload
    if not request.user.is_authenticated or getattr(request.user, 'role', None) != 'super_admin':
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    serializer = SiteMediaSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsSuperAdmin])
def site_media_detail(request, media_id):
    """
    PATCH  /api/media/<id>/   → update caption / order / is_active
    DELETE /api/media/<id>/   → delete image and its file from disk
    """
    try:
        media = SiteMedia.objects.get(id=media_id)
    except SiteMedia.DoesNotExist:
        return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        if media.image:
            media.image.delete(save=False)
        if media.video:
            media.video.delete(save=False)
        media.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = SiteMediaSerializer(media, data=request.data, partial=True, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def review_list(request):
    """
    GET  /api/reviews/  → approved reviews (public)
    POST /api/reviews/  → submit a new review (public, pending approval)
    """
    if request.method == 'GET':
        qs = Review.objects.filter(is_approved=True).order_by('-created_at')
        return Response(ReviewSerializer(qs, many=True).data)

    serializer = ReviewSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST'])
@permission_classes([IsSuperAdmin])
def review_admin_list(request):
    """GET /api/reviews/admin/ → all reviews; POST not used (submit is public)."""
    qs = Review.objects.all().order_by('-created_at')
    return Response(ReviewAdminSerializer(qs, many=True).data)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsSuperAdmin])
def review_admin_detail(request, review_id):
    """PATCH /api/reviews/admin/<id>/ → approve/update. DELETE → remove."""
    try:
        review = Review.objects.get(id=review_id)
    except Review.DoesNotExist:
        return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        review.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = ReviewAdminSerializer(review, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
