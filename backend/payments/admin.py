from django.contrib import admin

from .models import Coupon, Review


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    """
    Admin for discount coupons.
    used_count is read-only — it's incremented automatically when a booking
    applies the coupon, never manually edited.
    """

    list_display = ['code', 'discount_type', 'discount_value', 'used_count', 'max_uses', 'valid_from', 'valid_until', 'is_active']
    list_filter = ['discount_type', 'is_active']
    search_fields = ['code', 'description']
    ordering = ['-created_at']
    readonly_fields = ['used_count', 'created_at']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """
    Admin for guest reviews.
    Reviews start unapproved — admin must explicitly approve them before
    they appear publicly on the website.
    The 'approve_reviews' bulk action lets the admin approve multiple at once.
    """

    list_display = ['user', 'booking', 'rating', 'title', 'is_approved', 'created_at']
    list_filter = ['rating', 'is_approved']
    search_fields = ['user__email', 'title', 'comment']
    ordering = ['-created_at']
    actions = ['approve_reviews']

    def approve_reviews(self, request, queryset):
        # Bulk action: select multiple reviews in the list and approve them all at once
        updated = queryset.update(is_approved=True)
        self.message_user(request, f'{updated} review(s) approved successfully.')
    approve_reviews.short_description = 'Approve selected reviews'
