import uuid
from django.db import models
from django.conf import settings


class Coupon(models.Model):
    """
    Discount coupon that guests can apply at checkout.
    Two types:
      - flat       → fixed amount off, e.g. ₹500 off
      - percentage → e.g. 15% off

    max_uses limits how many times the coupon can be used in total.
    used_count is incremented each time a booking successfully applies the coupon.
    """

    DISCOUNT_TYPE_CHOICES = [
        ('flat', 'Flat'),
        ('percentage', 'Percentage'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True)     # what the guest types, e.g. "DIWALI20"
    description = models.CharField(max_length=255, blank=True)
    discount_type = models.CharField(max_length=15, choices=DISCOUNT_TYPE_CHOICES, default='percentage')
    discount_value = models.DecimalField(max_digits=10, decimal_places=2)  # amount or % depending on type
    max_uses = models.IntegerField(null=True, blank=True)   # None = unlimited uses
    used_count = models.IntegerField(default=0)             # incremented on successful booking
    valid_from = models.DateField()
    valid_until = models.DateField()
    is_active = models.BooleanField(default=True)           # can be disabled without deleting
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'coupons'
        ordering = ['-created_at']

    def __str__(self):
        return self.code

    @property
    def is_exhausted(self):
        """Returns True if the coupon has reached its maximum usage limit."""
        if self.max_uses is None:
            return False    # unlimited — never exhausted
        return self.used_count >= self.max_uses


class Review(models.Model):
    """
    A guest review for a completed booking.

    Key rule: a Review is linked to a Booking (not just a User), which means
    only guests who actually stayed can leave a review — the booking_id FK
    is the gatekeeper. Also, OneToOne on booking means one review per stay.

    is_approved lets the admin moderate reviews before they go public on the website.

    Uses string FK 'hotel.Booking' to avoid circular import —
    Django resolves it at runtime, not at import time.
    """

    RATING_CHOICES = [(i, str(i)) for i in range(1, 6)]    # 1 to 5 stars

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews'
    )
    # OneToOne — one review per booking; string ref avoids circular import
    booking = models.OneToOneField(
        'hotel.Booking', on_delete=models.CASCADE, related_name='review'
    )
    rating = models.IntegerField(choices=RATING_CHOICES)    # 1–5 stars
    title = models.CharField(max_length=255, blank=True)    # optional headline, e.g. "Great stay!"
    comment = models.TextField()
    is_approved = models.BooleanField(default=False)        # admin must approve before it shows publicly
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-created_at']

    def __str__(self):
        return f"Review by {self.user.email} — {self.rating}/5"
