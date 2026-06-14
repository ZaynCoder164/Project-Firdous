import uuid
from django.db import models
from django.conf import settings


class RoomType(models.Model):
    """
    A category of room — Double, Suite, or Deluxe.
    Stores shared attributes like price, capacity, bed info, and description
    that apply to ALL individual rooms of this type.

    Why separate from Room?
    → If you have 10 Deluxe rooms and want to change the price,
      you update ONE RoomType record instead of 10 Room records.
    """

    TYPE_CHOICES = [
        ('double', 'Double'),
        ('suite', 'Suite'),
        ('deluxe', 'Deluxe'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)             # display name, e.g. "Deluxe King"
    slug = models.SlugField(unique=True)                # URL-friendly version, e.g. "deluxe-king"
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    description = models.TextField(blank=True)          # shown on the room listing page
    base_price = models.DecimalField(max_digits=10, decimal_places=2)  # price per night in ₹
    capacity = models.IntegerField(default=2)           # max number of guests
    bed_count = models.IntegerField(default=1)
    bed_type = models.CharField(max_length=50, blank=True)  # e.g. "King", "Twin", "Queen"
    size_sqft = models.IntegerField(default=300)
    is_active = models.BooleanField(default=True)       # hide a type without deleting it
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'room_types'
        ordering = ['base_price']   # cheapest first on the listing page

    def __str__(self):
        return self.name


class Amenity(models.Model):
    """
    A single amenity feature like "Free WiFi", "Swimming Pool", or "Mini Bar".
    Amenities are shared — one Amenity record is linked to many RoomTypes.
    The icon field holds a Lucide/FontAwesome icon name for the frontend.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)    # must be unique to avoid duplicates
    icon = models.CharField(max_length=100, blank=True)     # e.g. "wifi", "pool", "tv"

    class Meta:
        db_table = 'amenities'
        ordering = ['name']
        verbose_name_plural = 'amenities'

    def __str__(self):
        return self.name


class RoomTypeAmenity(models.Model):
    """
    Junction (many-to-many) table between RoomType and Amenity.
    Allows one amenity (e.g. "WiFi") to be associated with multiple room types,
    and one room type to have multiple amenities.
    """

    room_type = models.ForeignKey(
        RoomType, on_delete=models.CASCADE, related_name='amenity_links'
    )
    amenity = models.ForeignKey(
        Amenity, on_delete=models.CASCADE, related_name='room_type_links'
    )

    class Meta:
        db_table = 'room_type_amenities'
        unique_together = ('room_type', 'amenity')  # prevent duplicate links

    def __str__(self):
        return f"{self.room_type.name} — {self.amenity.name}"


class Room(models.Model):
    """
    A single physical room in the hotel, e.g. Room 101, Room 202.
    Each room belongs to a RoomType which defines its price, capacity, and features.

    Room only stores what's unique per room:
    its number, floor, current status, and whether it's featured.
    Everything else (price, description, amenities) comes from room_type.
    """

    STATUS_CHOICES = [
        ('available', 'Available'),
        ('occupied', 'Occupied'),
        ('maintenance', 'Maintenance'),
        ('reserved', 'Reserved'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # PROTECT prevents deleting a RoomType if rooms exist under it
    room_type = models.ForeignKey(RoomType, on_delete=models.PROTECT, related_name='rooms')
    room_number = models.CharField(max_length=20, unique=True)  # e.g. "101", "PH-1"
    floor_number = models.IntegerField(default=1)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    is_featured = models.BooleanField(default=False)    # show this room on the homepage highlights
    notes = models.TextField(blank=True)                # internal notes for staff (e.g. "AC needs service")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'rooms'
        ordering = ['floor_number', 'room_number']

    def __str__(self):
        return f"Room {self.room_number} ({self.room_type.name})"


class RoomInventory(models.Model):
    """
    Tracks how many rooms of each type are available on a specific date.
    This is the source of truth for the availability calendar on the booking page.

    Why is this needed?
    → Without this, two guests could book the last available room at the same time
      (race condition / double booking). The inventory is decremented atomically
      when a booking is confirmed.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room_type = models.ForeignKey(RoomType, on_delete=models.CASCADE, related_name='inventory')
    date = models.DateField()
    total_rooms = models.IntegerField(default=0)        # how many rooms of this type exist
    available_rooms = models.IntegerField(default=0)    # how many are still bookable today

    class Meta:
        db_table = 'room_inventory'
        unique_together = ('room_type', 'date')         # one record per type per day
        ordering = ['date']

    def __str__(self):
        return f"{self.room_type.name} - {self.date} ({self.available_rooms} available)"


class SeasonalPrice(models.Model):
    """
    A price override for a specific date range, e.g. Diwali special or summer peak pricing.
    When calculating a booking price, the system checks if a seasonal price is active
    for those dates and uses it instead of RoomType.base_price.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room_type = models.ForeignKey(RoomType, on_delete=models.CASCADE, related_name='seasonal_prices')
    name = models.CharField(max_length=100)             # e.g. "Diwali Special", "Summer Peak"
    start_date = models.DateField()
    end_date = models.DateField()
    price_per_night = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)       # can be toggled without deleting

    class Meta:
        db_table = 'seasonal_prices'
        ordering = ['start_date']

    def __str__(self):
        return f"{self.room_type.name} - {self.name} (₹{self.price_per_night}/night)"


class Gallery(models.Model):
    """
    Images for the hotel website.
    Images can be tied to a specific RoomType (room photos) or left unlinked
    (hotel exterior, dining area, lobby, etc.).
    The category and is_featured fields let the frontend filter and display
    the right images in the right sections.
    """

    CATEGORY_CHOICES = [
        ('exterior', 'Exterior'),
        ('interior', 'Interior'),
        ('amenities', 'Amenities'),
        ('dining', 'Dining'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Link to a room type (category-level photos — shared across all rooms of this type)
    room_type = models.ForeignKey(
        RoomType, on_delete=models.CASCADE, related_name='gallery',
        null=True, blank=True
    )
    # Link to a specific physical room (room-level photos — unique to that room)
    room = models.ForeignKey(
        Room, on_delete=models.CASCADE, related_name='gallery',
        null=True, blank=True
    )
    image = models.ImageField(upload_to='gallery/%Y/%m/', null=True, blank=True)
    image_url = models.URLField(blank=True, default='')  # kept for backward compatibility
    caption = models.CharField(max_length=255, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    is_featured = models.BooleanField(default=False)    # shown in the hero/homepage gallery section
    order = models.IntegerField(default=0)              # lower number = displayed first
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'gallery'
        ordering = ['order', '-created_at']
        verbose_name_plural = 'gallery'

    def __str__(self):
        return f"{self.category} — {self.caption or self.image_url[:60]}"


class SiteMedia(models.Model):
    """
    Admin-managed images/videos for the public website: hero section and gallery.
    Unlike Gallery (which is tied to room types), SiteMedia is purely for
    content the admin wants to display on the homepage.
    """

    CATEGORY_CHOICES = [
        ('hero', 'Hero Section'),
        ('gallery', 'Gallery'),
    ]

    MEDIA_TYPE_CHOICES = [
        ('image', 'Image'),
        ('video', 'Video'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPE_CHOICES, default='image')
    image = models.ImageField(upload_to='site_media/%Y/%m/', blank=True)
    video = models.FileField(upload_to='site_media/videos/%Y/%m/', blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='gallery')
    caption = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'site_media'
        ordering = ['order', '-created_at']

    def __str__(self):
        return f"{self.get_category_display()} — {self.caption or str(self.id)[:8]}"



class Offer(models.Model):
    """
    Promotional offers shown on the homepage (e.g. "Weekend Special — 20% off Suites").
    These are pure CMS/content records — no price logic here.
    The actual discount is handled by Coupon (in the payments app).
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField()
    badge = models.CharField(max_length=50, blank=True)     # e.g. "Limited Time", "Hot Deal"
    image_url = models.URLField(blank=True)                 # banner image for the offer card
    valid_from = models.DateField()
    valid_until = models.DateField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'offers'
        ordering = ['-valid_from']

    def __str__(self):
        return self.title


class ContactMessage(models.Model):
    """
    Messages submitted through the website's contact / enquiry form.
    The status field lets the admin track which messages have been replied to.
    """

    STATUS_CHOICES = [
        ('new', 'New'),
        ('replied', 'Replied'),
        ('closed', 'Closed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    subject = models.CharField(max_length=255)
    message = models.TextField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='new')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'contact_messages'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} — {self.subject}"


class Booking(models.Model):
    """
    A reservation made by a guest for a specific room and date range.

    Price is stored broken down (base_price, discount, tax, total_price) at
    the time of booking — this means if you later change room prices or seasonal
    rates, old booking invoices stay accurate.

    The coupon FK uses a string reference ('payments.Coupon') to avoid a
    circular import — Django resolves it at runtime, not at import time.
    """

    STATUS_CHOICES = [
        ('pending', 'Pending'),         # created, payment not yet done
        ('confirmed', 'Confirmed'),     # payment received
        ('checked_in', 'Checked In'),   # guest has arrived
        ('checked_out', 'Checked Out'), # guest has left
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),     # booking fully done and reviewed
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room = models.ForeignKey(Room, on_delete=models.PROTECT, related_name='bookings')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookings')
    # String FK to payments.Coupon — avoids circular import between hotel ↔ payments apps
    coupon = models.ForeignKey(
        'payments.Coupon', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='bookings'
    )
    # Guest details stored separately so a booking can be made on behalf of someone else
    guest_name = models.CharField(max_length=255)
    guest_email = models.EmailField()
    guest_phone = models.CharField(max_length=20, blank=True, default='')
    check_in = models.DateField()
    check_out = models.DateField()
    adults = models.IntegerField(default=1)
    children = models.IntegerField(default=0)
    special_requests = models.TextField(blank=True, default='')
    # Price breakdown — stored at booking time so invoices are immutable
    base_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'bookings'
        ordering = ['-created_at']

    def __str__(self):
        return f"Booking {self.id} — {self.guest_name}"

    @property
    def nights(self):
        # Computed on the fly — no need to store it since check_in/check_out are already there
        return (self.check_out - self.check_in).days


class Payment(models.Model):
    """
    A payment transaction linked to a booking.
    A booking can have multiple payment records (e.g. first attempt failed, second succeeded).
    Razorpay fields are filled in only after the payment gateway callback.
    """

    STATUS_CHOICES = [
        ('pending', 'Pending'),     # order created but not paid yet
        ('success', 'Success'),     # payment verified
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='payments')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=10, default='INR')
    provider = models.CharField(max_length=50, default='razorpay')  # payment gateway name
    # These three fields are populated after Razorpay webhook/callback
    razorpay_order_id = models.CharField(max_length=255, unique=True, null=True, blank=True)
    razorpay_payment_id = models.CharField(max_length=255, unique=True, null=True, blank=True)
    razorpay_signature = models.TextField(null=True, blank=True)    # HMAC-SHA256 signature for verification
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_method = models.CharField(max_length=50, blank=True, default='')  # e.g. "upi", "card", "netbanking"
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'payments'
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment {self.id} — {self.status}"


class ManagerPermission(models.Model):
    """
    Fine-grained permission grants for manager-role users.
    A manager can only perform actions they've been explicitly granted by a super_admin.
    Example: a manager may have 'manage_bookings' but not 'manage_rooms'.
    """

    PERMISSION_CHOICES = [
        ('manage_rooms', 'Manage Rooms'),
        ('manage_bookings', 'Manage Bookings'),
        ('view_reports', 'View Reports'),
        ('manage_customers', 'Manage Customers'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    manager = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='manager_permissions',
    )
    permission = models.CharField(max_length=30, choices=PERMISSION_CHOICES)
    # Track who granted this permission for accountability
    granted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='granted_permissions',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'manager_permissions'
        unique_together = ('manager', 'permission')  # can't grant the same permission twice
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.manager.email} — {self.permission}"
