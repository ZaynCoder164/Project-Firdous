from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Django's built-in admin panel — available at /admin
    path('admin/', admin.site.urls),

    # Accounts: register, login, profile, staff, notifications, audit logs
    # e.g. POST /api/auth/register/   POST /api/auth/login/
    path('api/auth/', include('accounts.urls')),

    # Hotel: room types, rooms, bookings, payments, permissions, analytics
    # e.g. GET /api/room-types/   POST /api/bookings/create/
    path('api/', include('hotel.urls')),

    # Payments: Razorpay order creation + verification, coupons, reviews
    # e.g. POST /api/payments/create-order/   POST /api/payments/verify/
    path('api/payments/', include('payments.urls')),
]

# Serve uploaded media files in development (DEBUG=True only).
# In production, a web server like Nginx should serve the media/ folder directly.
# Without this, uploaded images (gallery photos, avatars) won't load in the browser.
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
