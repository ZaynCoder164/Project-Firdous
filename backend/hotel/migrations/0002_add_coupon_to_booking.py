import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    """
    Adds the coupon FK to the Booking model.

    This migration exists as a separate step from 0001_initial because of a
    circular dependency:
      - hotel.Booking references payments.Coupon  (hotel depends on payments)
      - payments.Review references hotel.Booking  (payments depends on hotel)

    Django cannot create both tables at the same time if each waits for the other.
    Solution:
      0001: create all hotel tables WITHOUT the coupon FK
      payments.0001: create coupons + reviews (Review can now FK to hotel.Booking)
      0002 (this file): add the coupon FK to Booking now that coupons table exists
    """

    dependencies = [
        ('hotel', '0001_initial'),       # Booking table already exists
        ('payments', '0001_initial'),    # coupons table now exists
    ]

    operations = [
        migrations.AddField(
            model_name='booking',
            name='coupon',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='bookings',
                to='payments.coupon',
            ),
        ),
    ]
