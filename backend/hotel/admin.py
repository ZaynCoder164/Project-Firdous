from django.contrib import admin

from .models import (
    RoomType, Amenity, RoomTypeAmenity, Room, RoomInventory,
    SeasonalPrice, Gallery, Offer, ContactMessage,
    Booking, Payment, ManagerPermission,
)


# ─────────────────────────────────────────────
# INLINE ADMINS
# Inlines let you manage related records directly from the parent model's page.
# e.g. opening a RoomType shows its amenities and gallery images inline.
# ─────────────────────────────────────────────

class RoomTypeAmenityInline(admin.TabularInline):
    """Allows adding/removing amenities directly on the RoomType edit page."""
    model = RoomTypeAmenity
    extra = 1   # show 1 blank row by default for quick additions


class GalleryInline(admin.TabularInline):
    """Allows adding images directly on the RoomType edit page."""
    model = Gallery
    extra = 1
    fields = ['image_url', 'caption', 'category', 'is_featured', 'order']


class SeasonalPriceInline(admin.TabularInline):
    """Allows adding seasonal pricing directly on the RoomType edit page."""
    model = SeasonalPrice
    extra = 1


# ─────────────────────────────────────────────
# ROOM MANAGEMENT
# ─────────────────────────────────────────────

@admin.register(RoomType)
class RoomTypeAdmin(admin.ModelAdmin):
    """
    Central admin for room categories.
    prepopulated_fields auto-fills the slug from the name as you type.
    Inlines make it easy to manage amenities, gallery, and prices
    all in one place without switching pages.
    """

    list_display = ['name', 'type', 'base_price', 'capacity', 'bed_count', 'size_sqft', 'is_active']
    list_filter = ['type', 'is_active']
    search_fields = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}   # auto-generates URL slug from name
    inlines = [RoomTypeAmenityInline, GalleryInline, SeasonalPriceInline]


@admin.register(Amenity)
class AmenityAdmin(admin.ModelAdmin):
    """Admin for the global amenity library (WiFi, Pool, TV, etc.)."""

    list_display = ['name', 'icon']
    search_fields = ['name']


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    """
    Admin for individual physical rooms.
    Lets staff quickly see and change a room's status (e.g. mark under maintenance).
    """

    list_display = ['room_number', 'room_type', 'floor_number', 'status', 'is_featured']
    list_filter = ['room_type', 'status', 'is_featured', 'floor_number']
    search_fields = ['room_number', 'room_type__name']
    ordering = ['floor_number', 'room_number']


@admin.register(RoomInventory)
class RoomInventoryAdmin(admin.ModelAdmin):
    """
    Admin for daily room availability counts.
    date_hierarchy adds a date drill-down bar at the top of the list.
    """

    list_display = ['room_type', 'date', 'total_rooms', 'available_rooms']
    list_filter = ['room_type']
    date_hierarchy = 'date'     # adds a clickable year → month → day breadcrumb


@admin.register(SeasonalPrice)
class SeasonalPriceAdmin(admin.ModelAdmin):
    """Admin for seasonal pricing rules like Diwali, New Year, Summer Peak."""

    list_display = ['room_type', 'name', 'start_date', 'end_date', 'price_per_night', 'is_active']
    list_filter = ['room_type', 'is_active']
    search_fields = ['name', 'room_type__name']


# ─────────────────────────────────────────────
# CONTENT MANAGEMENT
# ─────────────────────────────────────────────

@admin.register(Gallery)
class GalleryAdmin(admin.ModelAdmin):
    """Admin for the image gallery — used to manage photos shown on the website."""

    list_display = ['room_type', 'category', 'caption', 'is_featured', 'order']
    list_filter = ['category', 'is_featured', 'room_type']
    search_fields = ['caption']
    ordering = ['order']    # lower order = shown first


@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    """Admin for promotional offer banners on the homepage."""

    list_display = ['title', 'badge', 'valid_from', 'valid_until', 'is_active']
    list_filter = ['is_active']
    search_fields = ['title']
    date_hierarchy = 'valid_from'


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    """
    Admin for contact/enquiry form submissions.
    readonly_fields prevents accidental edits to what the guest originally wrote.
    Staff can only change the status (new → replied → closed).
    """

    list_display = ['name', 'email', 'subject', 'status', 'created_at']
    list_filter = ['status']
    search_fields = ['name', 'email', 'subject']
    ordering = ['-created_at']
    readonly_fields = ['name', 'email', 'phone', 'subject', 'message', 'created_at']


# ─────────────────────────────────────────────
# BOOKINGS & PAYMENTS
# ─────────────────────────────────────────────

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    """
    Admin for reservations.
    nights is a computed column — uses the model's @property, not a DB field.
    Price fields are read-only to prevent manually overriding the calculated invoice.
    """

    list_display = ['guest_name', 'room', 'check_in', 'check_out', 'get_nights', 'total_price', 'status']
    list_filter = ['status', 'room__room_type']
    search_fields = ['guest_name', 'guest_email', 'room__room_number']
    ordering = ['-created_at']
    readonly_fields = ['base_price', 'discount', 'tax', 'total_price', 'created_at', 'updated_at']

    def get_nights(self, obj):
        return obj.nights   # delegates to the model's computed property
    get_nights.short_description = 'Nights'


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """
    Admin for payment transactions.
    Razorpay fields are read-only — they come from the payment gateway and
    should never be manually edited.
    """

    list_display = ['id', 'booking', 'amount', 'provider', 'status', 'created_at']
    list_filter = ['status', 'provider']
    search_fields = ['razorpay_order_id', 'razorpay_payment_id']
    ordering = ['-created_at']
    readonly_fields = ['razorpay_order_id', 'razorpay_payment_id', 'razorpay_signature']


@admin.register(ManagerPermission)
class ManagerPermissionAdmin(admin.ModelAdmin):
    """Admin for manager permission grants — shows who has what access."""

    list_display = ['manager', 'permission', 'granted_by', 'created_at']
    list_filter = ['permission']
    search_fields = ['manager__email']
