from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import Coupon, Review

User = get_user_model()


class CouponSerializer(serializers.ModelSerializer):
    """
    Serializer for discount coupons.
    is_exhausted is a computed property from the model —
    it's True when used_count >= max_uses (and False for unlimited coupons).
    used_count is read-only so the frontend can't manipulate usage numbers.
    """

    is_exhausted = serializers.BooleanField(read_only=True)     # computed from model property

    class Meta:
        model = Coupon
        fields = [
            'id', 'code', 'description', 'discount_type', 'discount_value',
            'max_uses', 'used_count', 'valid_from', 'valid_until',
            'is_active', 'is_exhausted', 'created_at',
        ]
        read_only_fields = ['id', 'used_count', 'created_at']


class CouponValidateSerializer(serializers.Serializer):
    """
    Used to validate a coupon code before the guest confirms a booking.
    The frontend sends just the code string; the view looks it up and
    returns the full CouponSerializer response if valid.
    """

    code = serializers.CharField(max_length=50)


class ReviewSerializer(serializers.ModelSerializer):
    """
    Serializer for guest reviews.

    user_id is set automatically in create() from request.user — the frontend
    never sends it directly (security: a guest can't post as another user).

    is_approved is read-only — only the admin can approve a review through
    the Django admin panel, not through the API.

    booking_id links this review to a specific stay, enforcing the rule that
    only guests who completed a booking can leave a review.
    """

    # Flat fields for easy display in review cards on the frontend
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Review
        fields = [
            'id', 'user_id', 'user_name', 'user_email',
            'booking_id', 'rating', 'title', 'comment',
            'is_approved', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'user_id', 'is_approved', 'created_at', 'updated_at']

    def create(self, validated_data):
        # Auto-attach the logged-in user — frontend doesn't send user_id
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
