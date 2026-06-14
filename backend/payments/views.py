import os
import hashlib
import hmac
import requests
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from accounts.permissions import IsSuperAdmin, IsManagerOrSuperAdmin
from hotel.models import Payment, Booking
from .models import Coupon, Review
from .serializers import (
    CouponSerializer, CouponValidateSerializer, ReviewSerializer,
)


# ═══════════════════════════════════════════════════════════
# RAZORPAY — Payment gateway integration
# ═══════════════════════════════════════════════════════════

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_razorpay_order(request):
    """
    Step 1 of payment flow.
    Frontend sends the booking amount → we create a Razorpay order → return order_id.
    The frontend uses the order_id to open the Razorpay payment popup.
    """
    amount = request.data.get('amount')
    currency = request.data.get('currency', 'INR')
    receipt = request.data.get('receipt', f'rcpt_{int(__import__("time").time())}')
    notes = request.data.get('notes', {})

    key_id = os.environ.get('RAZORPAY_KEY_ID')
    key_secret = os.environ.get('RAZORPAY_KEY_SECRET')

    if not key_id or not key_secret:
        return Response(
            {'error': 'Razorpay credentials not configured'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    try:
        response = requests.post(
            'https://api.razorpay.com/v1/orders',
            auth=(key_id, key_secret),
            json={
                'amount': int(float(amount) * 100),  # Razorpay expects paise (₹1 = 100 paise)
                'currency': currency,
                'receipt': receipt,
                'notes': notes,
            },
        )

        if not response.ok:
            error_data = response.json()
            return Response(
                {'error': error_data.get('error', {}).get('description', 'Failed to create order')},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order = response.json()
        return Response({
            'order_id': order['id'],
            'key_id': key_id,
            'amount': order['amount'],
            'currency': order['currency'],
        })

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_razorpay_payment(request):
    """
    Step 2 of payment flow.
    After the user pays, Razorpay sends back 3 values. We use HMAC-SHA256 to verify
    the signature is genuine (not tampered with), then mark the booking as confirmed.
    """
    razorpay_order_id = request.data.get('razorpay_order_id')
    razorpay_payment_id = request.data.get('razorpay_payment_id')
    razorpay_signature = request.data.get('razorpay_signature')
    payment_id = request.data.get('payment_id')
    booking_id = request.data.get('booking_id')

    key_secret = os.environ.get('RAZORPAY_KEY_SECRET')
    if not key_secret:
        return Response(
            {'error': 'Razorpay credentials not configured'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    # Verify the signature: Razorpay signs "order_id|payment_id" with our secret key
    body = f'{razorpay_order_id}|{razorpay_payment_id}'
    expected_signature = hmac.new(
        key_secret.encode('utf-8'),
        body.encode('utf-8'),
        hashlib.sha256,
    ).hexdigest()

    if expected_signature != razorpay_signature:
        return Response(
            {'error': 'Payment verification failed — signature mismatch'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        Payment.objects.filter(id=payment_id).update(
            razorpay_payment_id=razorpay_payment_id,
            razorpay_signature=razorpay_signature,
            status='success',
        )
        Booking.objects.filter(id=booking_id).update(status='confirmed')

        return Response({'success': True, 'message': 'Payment verified successfully'})

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ═══════════════════════════════════════════════════════════
# COUPONS
# ═══════════════════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsManagerOrSuperAdmin])
def coupon_list(request):
    """
    Admin-only: list all coupons.
    Managers and super_admin can see the full coupon library with usage stats.
    """
    coupons = Coupon.objects.all()
    return Response(CouponSerializer(coupons, many=True).data)


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def coupon_create(request):
    """
    super_admin only: create a new discount coupon.
    e.g. POST { "code": "DIWALI20", "discount_type": "percentage", "discount_value": 20, ... }
    """
    serializer = CouponSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsSuperAdmin])
def coupon_update(request, coupon_id):
    """
    super_admin only: edit an existing coupon (e.g. extend validity, change discount).
    """
    try:
        coupon = Coupon.objects.get(id=coupon_id)
    except Coupon.DoesNotExist:
        return Response({'error': 'Coupon not found.'}, status=status.HTTP_404_NOT_FOUND)

    serializer = CouponSerializer(coupon, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsSuperAdmin])
def coupon_delete(request, coupon_id):
    """super_admin only: delete a coupon."""
    try:
        coupon = Coupon.objects.get(id=coupon_id)
    except Coupon.DoesNotExist:
        return Response({'error': 'Coupon not found.'}, status=status.HTTP_404_NOT_FOUND)
    coupon.delete()
    return Response({'message': 'Coupon deleted.'}, status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def coupon_validate(request):
    """
    Used by the booking form: guest enters a coupon code before confirming.
    Returns the coupon details (discount type + value) if valid, or an error if not.

    Checks:
      1. Code exists and is active
      2. Today is within valid_from → valid_until
      3. Coupon hasn't exceeded max_uses
    """
    serializer = CouponValidateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    code = serializer.validated_data['code']
    today = timezone.now().date()

    try:
        coupon = Coupon.objects.get(code__iexact=code, is_active=True)
    except Coupon.DoesNotExist:
        return Response({'error': 'Invalid or inactive coupon code.'}, status=status.HTTP_404_NOT_FOUND)

    if today < coupon.valid_from:
        return Response({'error': 'This coupon is not active yet.'}, status=status.HTTP_400_BAD_REQUEST)

    if today > coupon.valid_until:
        return Response({'error': 'This coupon has expired.'}, status=status.HTTP_400_BAD_REQUEST)

    if coupon.is_exhausted:
        return Response({'error': 'This coupon has reached its usage limit.'}, status=status.HTTP_400_BAD_REQUEST)

    return Response(CouponSerializer(coupon).data)


# ═══════════════════════════════════════════════════════════
# REVIEWS
# ═══════════════════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([AllowAny])
def review_list(request):
    """
    Public: returns only approved reviews — shown in the testimonials section.
    Guests can filter by rating: GET /api/payments/reviews/?rating=5
    """
    reviews = Review.objects.filter(is_approved=True).select_related('user', 'booking')
    rating = request.query_params.get('rating')
    if rating:
        reviews = reviews.filter(rating=rating)
    return Response(ReviewSerializer(reviews, many=True).data)


@api_view(['GET'])
@permission_classes([IsManagerOrSuperAdmin])
def review_list_admin(request):
    """
    Admin-only: returns ALL reviews including unapproved ones.
    Used in the admin dashboard to moderate and approve reviews.
    """
    reviews = Review.objects.all().select_related('user', 'booking')
    return Response(ReviewSerializer(reviews, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def review_create(request):
    """
    Logged-in guest submits a review after their stay.
    The booking_id in the request must belong to this user and be completed.
    Review starts unapproved — admin approves it before it goes public.
    """
    booking_id = request.data.get('booking_id')

    # Verify the booking belongs to this user and is completed
    try:
        booking = Booking.objects.get(id=booking_id, user=request.user)
    except Booking.DoesNotExist:
        return Response(
            {'error': 'Booking not found or does not belong to you.'},
            status=status.HTTP_404_NOT_FOUND,
        )

    if booking.status not in ('checked_out', 'completed'):
        return Response(
            {'error': 'You can only review a completed stay.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # OneToOne — reject if a review already exists for this booking
    if hasattr(booking, 'review'):
        return Response(
            {'error': 'You have already submitted a review for this booking.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = ReviewSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsSuperAdmin])
def review_delete(request, review_id):
    """super_admin only: delete an inappropriate review."""
    try:
        review = Review.objects.get(id=review_id)
    except Review.DoesNotExist:
        return Response({'error': 'Review not found.'}, status=status.HTTP_404_NOT_FOUND)
    review.delete()
    return Response({'message': 'Review deleted.'}, status=status.HTTP_204_NO_CONTENT)
