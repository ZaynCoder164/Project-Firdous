from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.db.models import Q

from .models import (
    RoomType, Amenity, RoomTypeAmenity, Room, RoomInventory,
    SeasonalPrice, Gallery, Offer, ContactMessage,
    Booking, Payment, ManagerPermission, SiteMedia,
)
from payments.models import Review

User = get_user_model()


class AmenitySerializer(serializers.ModelSerializer):
    """Serializes a single amenity (name + icon) for use inside RoomTypeSerializer."""

    class Meta:
        model = Amenity
        fields = ['id', 'name', 'icon']


class GallerySerializer(serializers.ModelSerializer):
    """
    Read serializer for gallery images — used as a nested list inside RoomTypeSerializer.
    image_url returns the uploaded file URL if an image was uploaded, otherwise the legacy URLField value.
    """

    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Gallery
        fields = ['id', 'image_url', 'caption', 'category', 'is_featured', 'order']

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image:
            url = obj.image.url
            if not url.startswith('/'):
                url = '/' + url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or None


class GalleryUploadSerializer(serializers.ModelSerializer):
    """
    Write/read serializer for admin gallery uploads.
    Accepts a file via `image`. Link target is mutually exclusive:
      - room_type_id → category-level photo (shared across all rooms of that type)
      - room_id      → room-specific photo (only for that physical room)
    Returns `image_url` as an absolute URL for the frontend.
    """

    image = serializers.ImageField(required=True)
    room_type_id = serializers.UUIDField(required=False, allow_null=True, write_only=True)
    room_id = serializers.UUIDField(required=False, allow_null=True, write_only=True)
    room_number = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Gallery
        fields = ['id', 'room_type_id', 'room_id', 'room_number', 'image', 'image_url', 'caption', 'category', 'is_featured', 'order', 'created_at']
        read_only_fields = ['id', 'image_url', 'room_number', 'created_at']
        extra_kwargs = {'image': {'write_only': True}}

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image:
            url = obj.image.url
            if not url.startswith('/'):
                url = '/' + url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or None

    def get_room_number(self, obj):
        return obj.room.room_number if obj.room_id else None

    def create(self, validated_data):
        room_type_id = validated_data.pop('room_type_id', None)
        room_id = validated_data.pop('room_id', None)
        validated_data.setdefault('image_url', '')
        if room_id:
            try:
                validated_data['room'] = Room.objects.get(id=room_id)
            except Room.DoesNotExist:
                pass
        elif room_type_id:
            try:
                validated_data['room_type'] = RoomType.objects.get(id=room_type_id)
            except RoomType.DoesNotExist:
                pass
        return Gallery.objects.create(**validated_data)


class RoomTypeWriteSerializer(serializers.ModelSerializer):
    """Flat serializer for creating / updating a room type (admin only)."""

    class Meta:
        model = RoomType
        fields = [
            'id', 'name', 'slug', 'type', 'description',
            'base_price', 'capacity', 'bed_count', 'bed_type', 'size_sqft', 'is_active',
        ]
        read_only_fields = ['id']
        extra_kwargs = {'slug': {'required': False}}


class RoomTypeSerializer(serializers.ModelSerializer):
    """
    Full serializer for a room type, including its amenities and combined gallery.
    Used on the room listing and room detail pages.

    gallery returns ALL photos for this type: type-level (category) photos
    AND photos uploaded for individual rooms of this type — merged and ordered.
    """

    amenities = serializers.SerializerMethodField()
    gallery = serializers.SerializerMethodField()

    class Meta:
        model = RoomType
        fields = [
            'id', 'name', 'slug', 'type', 'description', 'base_price',
            'capacity', 'bed_count', 'bed_type', 'size_sqft',
            'is_active', 'amenities', 'gallery', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_amenities(self, obj):
        amenity_links = obj.amenity_links.select_related('amenity').all()
        return AmenitySerializer([link.amenity for link in amenity_links], many=True).data

    def get_gallery(self, obj):
        # Show per-room photos on the detail page.
        # Fall back to the category-level photo only if no rooms have photos yet.
        room_photos = list(
            Gallery.objects.filter(room__room_type=obj).order_by('order', '-created_at')
        )
        if room_photos:
            return GallerySerializer(room_photos, many=True, context=self.context).data
        type_photos = Gallery.objects.filter(room_type=obj).order_by('order', '-created_at')
        return GallerySerializer(type_photos, many=True, context=self.context).data


class RoomSerializer(serializers.ModelSerializer):
    """
    Serializer for an individual physical room.
    Returns nested room_type details on read (so the frontend gets full info in one request).
    Accepts room_type_id (UUID) on write — validated against actual RoomType records.
    gallery returns this room's own photos (not the type-level photos).
    """

    room_type = RoomTypeSerializer(read_only=True)
    room_type_id = serializers.PrimaryKeyRelatedField(
        source='room_type',
        queryset=RoomType.objects.all(),
        write_only=True,
    )
    gallery = GallerySerializer(many=True, read_only=True)

    class Meta:
        model = Room
        fields = [
            'id', 'room_type', 'room_type_id', 'room_number',
            'floor_number', 'status', 'is_featured', 'notes',
            'gallery', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'gallery', 'created_at', 'updated_at']


class RoomInventorySerializer(serializers.ModelSerializer):
    """Serializes daily availability counts per room type — used by the booking calendar."""

    class Meta:
        model = RoomInventory
        fields = ['id', 'room_type', 'date', 'total_rooms', 'available_rooms']


class SeasonalPriceSerializer(serializers.ModelSerializer):
    """Serializes seasonal pricing rules — used in the admin and pricing engine."""

    class Meta:
        model = SeasonalPrice
        fields = ['id', 'room_type', 'name', 'start_date', 'end_date', 'price_per_night', 'is_active']


class OfferSerializer(serializers.ModelSerializer):
    """Serializes homepage promotional offer banners."""

    class Meta:
        model = Offer
        fields = ['id', 'title', 'description', 'badge', 'image_url', 'valid_from', 'valid_until', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class ContactMessageSerializer(serializers.ModelSerializer):
    """
    Serializer for the contact/enquiry form.
    status is read-only — guests can submit a message but cannot change its status.
    Only the admin can mark it as replied/closed.
    """

    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'phone', 'subject', 'message', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'status', 'created_at', 'updated_at']


class BookingSerializer(serializers.ModelSerializer):
    """
    Full booking serializer used for creating a new booking (POST).

    - room is nested read-only so the response includes full room details.
    - room_id is write-only — the frontend sends just the UUID.
    - user is set automatically from request.user in create() below.
    - price fields (base_price, discount, tax, total_price) are read-only
      because they're calculated on the backend, not sent by the frontend.
    - nights is a computed property from the model (check_out - check_in).
    """

    room = RoomSerializer(read_only=True)
    room_id = serializers.UUIDField(write_only=True)
    nights = serializers.IntegerField(read_only=True)   # computed property from model

    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['id', 'user', 'base_price', 'discount', 'tax', 'total_price', 'created_at', 'updated_at']

    def create(self, validated_data):
        # Attach the authenticated user automatically — the frontend doesn't send user_id
        validated_data['user'] = self.context['request'].user
        room_id = validated_data.pop('room_id')
        validated_data['room_id'] = room_id
        return super().create(validated_data)


class BookingListSerializer(serializers.ModelSerializer):
    """
    Lightweight booking serializer used for lists and admin tables.
    Flattens nested room/user info into flat fields for easier frontend rendering.
    e.g. room_type_name, user_email instead of room.room_type.name, user.email
    """

    room_number = serializers.CharField(source='room.room_number', read_only=True)
    room_type_name = serializers.CharField(source='room.room_type.name', read_only=True)
    room_type = serializers.CharField(source='room.room_type.type', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    nights = serializers.IntegerField(read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'room_id', 'room_number', 'room_type_name', 'room_type',
            'user_id', 'user_name', 'user_email',
            'guest_name', 'guest_email', 'guest_phone',
            'check_in', 'check_out', 'nights', 'adults', 'children',
            'base_price', 'discount', 'tax', 'total_price',
            'coupon_id', 'status', 'special_requests',
            'created_at', 'updated_at',
        ]


class PaymentSerializer(serializers.ModelSerializer):
    """
    Payment serializer — includes nested booking summary so the frontend
    can display full booking context alongside payment details.
    """

    booking = BookingListSerializer(read_only=True)

    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']


class ManagerPermissionSerializer(serializers.ModelSerializer):
    """Serializes manager permission records — used by the admin permissions panel."""

    class Meta:
        model = ManagerPermission
        fields = '__all__'
        read_only_fields = ['id', 'created_at']


class SiteMediaSerializer(serializers.ModelSerializer):
    """
    Serializer for admin-uploaded site media (hero + gallery).
    `image` / `video` are write-only (accept a file on POST/PUT).
    `image_url` / `video_url` are read-only computed absolute URLs.
    """

    image_url = serializers.SerializerMethodField()
    video_url = serializers.SerializerMethodField()

    class Meta:
        model = SiteMedia
        fields = [
            'id', 'media_type',
            'image', 'image_url',
            'video', 'video_url',
            'category', 'caption', 'is_active', 'order', 'created_at',
        ]
        read_only_fields = ['id', 'image_url', 'video_url', 'created_at']
        extra_kwargs = {
            'image': {'write_only': True, 'required': False},
            'video': {'write_only': True, 'required': False},
        }

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image:
            url = obj.image.url
            if not url.startswith('/'):
                url = '/' + url
            return request.build_absolute_uri(url) if request else url
        return None

    def get_video_url(self, obj):
        request = self.context.get('request')
        if obj.video:
            url = obj.video.url
            if not url.startswith('/'):
                url = '/' + url
            return request.build_absolute_uri(url) if request else url
        return None


class ReviewSerializer(serializers.ModelSerializer):
    guest_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'guest_name', 'rating', 'title', 'comment', 'is_approved', 'created_at']
        read_only_fields = ['id', 'is_approved', 'created_at']

    def get_guest_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


class ReviewAdminSerializer(serializers.ModelSerializer):
    guest_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'guest_name', 'rating', 'title', 'comment', 'is_approved', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_guest_name(self, obj):
        return obj.user.get_full_name() or obj.user.username
