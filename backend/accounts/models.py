import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model for the entire hotel system.
    Replaces Django's default User — uses EMAIL as the login field instead of username.
    Three roles:
      - customer   → hotel guests who book rooms
      - manager    → hotel staff with limited admin access
      - super_admin → hotel owner with full access
    UUID primary key so IDs are never guessable/sequential.
    """

    ROLE_CHOICES = [
        ('super_admin', 'Super Admin'),
        ('manager', 'Manager'),
        ('customer', 'Customer'),
    ]

    # UUID instead of auto-increment integer — safer for public-facing APIs
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    full_name = models.CharField(max_length=255, blank=True, default='')
    # Email is unique and used as the login credential
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    phone = models.CharField(max_length=20, blank=True, default='')
    avatar_url = models.URLField(blank=True, default='')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)  # set once on creation
    updated_at = models.DateTimeField(auto_now=True)      # updated on every save

    # Tell Django to use email for authentication instead of username
    USERNAME_FIELD = 'email'
    # username is still required by AbstractUser internals; we auto-set it below
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'profiles'   # custom table name in PostgreSQL
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.full_name} ({self.email})"

    def save(self, *args, **kwargs):
        # Keep username in sync with email so AbstractUser's internal checks pass
        if not self.username:
            self.username = self.email
        super().save(*args, **kwargs)

    def create_superuser(self, username, email=None, password=None, **extra_fields):
        # When running `python manage.py createsuperuser`, automatically set role=super_admin
        extra_fields.setdefault('role', 'super_admin')
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(username, email, password, **extra_fields)


class Staff(models.Model):
    """
    Extended profile for hotel employees (managers and super admins).
    Linked 1-to-1 with User — a staff member IS a User but with extra HR details
    like their department, position, and salary.
    """

    DEPARTMENT_CHOICES = [
        ('front_desk', 'Front Desk'),
        ('housekeeping', 'Housekeeping'),
        ('food_beverage', 'Food & Beverage'),
        ('maintenance', 'Maintenance'),
        ('management', 'Management'),
        ('security', 'Security'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # OneToOne ensures one staff record per user — deleting the user removes the staff record
    user = models.OneToOneField(
        'accounts.User', on_delete=models.CASCADE, related_name='staff_profile'
    )
    department = models.CharField(max_length=30, choices=DEPARTMENT_CHOICES)
    position = models.CharField(max_length=100)         # e.g. "Front Desk Supervisor"
    hire_date = models.DateField()
    salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)       # for soft-termination of staff
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'staff'
        ordering = ['department', 'position']

    def __str__(self):
        return f"{self.user.full_name} - {self.position}"


class Notification(models.Model):
    """
    In-app notifications sent to users.
    Examples: "Your booking is confirmed", "Payment failed", "Check-in tomorrow".
    Each notification belongs to one user and has a read/unread state.
    """

    TYPE_CHOICES = [
        ('booking_confirmed', 'Booking Confirmed'),
        ('booking_cancelled', 'Booking Cancelled'),
        ('payment_success', 'Payment Success'),
        ('payment_failed', 'Payment Failed'),
        ('check_in_reminder', 'Check-in Reminder'),
        ('check_out_reminder', 'Check-out Reminder'),
        ('general', 'General'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # FK to User — CASCADE means if the user is deleted, their notifications go too
    user = models.ForeignKey(
        'accounts.User', on_delete=models.CASCADE, related_name='notifications'
    )
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='general')
    title = models.CharField(max_length=255)            # short heading shown in notification bell
    message = models.TextField()                        # full notification body
    is_read = models.BooleanField(default=False)        # frontend uses this to show unread badge count
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.email} - {self.title}"


class AuditLog(models.Model):
    """
    Immutable record of every admin/staff action.
    Stores what changed (old_data → new_data) on which object and by whom.
    Useful for accountability and debugging in the admin dashboard.
    Never update or delete rows from this table — it's an append-only log.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # SET_NULL so logs are kept even if the user account is deleted
    user = models.ForeignKey(
        'accounts.User', on_delete=models.SET_NULL, null=True, related_name='audit_logs'
    )
    action = models.CharField(max_length=100)       # e.g. "created", "updated", "deleted"
    model_name = models.CharField(max_length=100)   # e.g. "Booking", "Room"
    object_id = models.CharField(max_length=100, blank=True)  # UUID of the affected record
    old_data = models.JSONField(null=True, blank=True)  # snapshot of the record BEFORE the change
    new_data = models.JSONField(null=True, blank=True)  # snapshot of the record AFTER the change
    ip_address = models.GenericIPAddressField(null=True, blank=True)  # who made the request
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_logs'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.action} on {self.model_name} by {self.user}"
