from django.urls import path
from . import views

urlpatterns = [
    # ── Room Types (public — shown on the website's "Our Rooms" page) ──────────
    # GET /api/room-types/           → list all active room types with amenities + gallery
    # GET /api/room-types/<slug>/    → detail for one room type (e.g. "deluxe-king")
    path('room-types/', views.room_type_list, name='room_type_list'),
    path('room-types/create/', views.room_type_create, name='room_type_create'),
    path('room-types/<slug:slug>/', views.room_type_detail, name='room_type_detail'),
    path('room-types/<slug:slug>/update/', views.room_type_update, name='room_type_update'),
    path('room-types/<slug:slug>/delete/', views.room_type_delete, name='room_type_delete'),

    # ── Individual Rooms ────────────────────────────────────────────────────────
    # GET    /api/rooms/                   → list rooms (filter by ?status= or ?room_type=)
    # POST   /api/rooms/create/            → add a new room (super_admin only)
    # GET    /api/rooms/<id>/              → single room detail
    # PUT    /api/rooms/<id>/update/       → edit a room (manager or super_admin)
    # DELETE /api/rooms/<id>/delete/       → remove a room (super_admin only)
    path('rooms/', views.room_list, name='room_list'),
    path('rooms/create/', views.room_create, name='room_create'),
    path('rooms/<uuid:room_id>/', views.room_detail, name='room_detail'),
    path('rooms/<uuid:room_id>/update/', views.room_update, name='room_update'),
    path('rooms/<uuid:room_id>/delete/', views.room_delete, name='room_delete'),

    # ── Bookings ────────────────────────────────────────────────────────────────
    # GET  /api/bookings/              → customers see their own; admins see all
    # POST /api/bookings/create/       → create a new booking (logged-in users only)
    # PUT  /api/bookings/<id>/update/  → update booking status (e.g. cancel)
    path('bookings/', views.booking_list, name='booking_list'),
    path('bookings/create/', views.booking_create, name='booking_create'),
    path('bookings/<uuid:booking_id>/update/', views.booking_update, name='booking_update'),

    # ── Payments ────────────────────────────────────────────────────────────────
    # GET /api/payments/   → customers see their own payments; admins see all
    path('payments/', views.payment_list, name='payment_list'),

    # ── Manager Permissions ─────────────────────────────────────────────────────
    # GET  /api/permissions/     → list permissions for current manager (or all if super_admin)
    # POST /api/permissions/set/ → bulk-assign permissions to a manager (super_admin only)
    path('permissions/', views.permission_list, name='permission_list'),
    path('permissions/set/', views.permission_set, name='permission_set'),

    # ── Contact Messages ─────────────────────────────────────────────────────────
    # POST /api/contact/          → submit enquiry form (public)
    # GET  /api/contact/          → list all messages (admin/manager)
    # PUT  /api/contact/<id>/     → update message status (admin/manager)
    path('contact/', views.contact_list, name='contact_list'),
    path('contact/create/', views.contact_create, name='contact_create'),
    path('contact/<uuid:contact_id>/update/', views.contact_update, name='contact_update'),

    # ── Analytics ───────────────────────────────────────────────────────────────
    # GET /api/analytics/   → dashboard stats (managers + super_admin only)
    path('analytics/', views.analytics, name='analytics'),

    # ── Gallery (room images) ────────────────────────────────────────────────────
    # GET  /api/gallery/          → list images (filter ?room_type_id=<uuid>)
    # POST /api/gallery/          → upload image for a room type (super_admin, multipart)
    # DELETE /api/gallery/<id>/   → delete image (super_admin)
    path('gallery/', views.gallery_list, name='gallery_list'),
    path('gallery/<uuid:gallery_id>/', views.gallery_delete, name='gallery_delete'),

    # ── Site Media ───────────────────────────────────────────────────────────────
    # GET  /api/media/          → list active images (public; filter ?category=hero|gallery)
    # POST /api/media/          → upload image (super_admin only, multipart/form-data)
    # PATCH/DELETE /api/media/<id>/  → update or delete an image (super_admin only)
    path('media/', views.site_media_list, name='site_media_list'),
    path('media/<uuid:media_id>/', views.site_media_detail, name='site_media_detail'),

    # ── Reviews ──────────────────────────────────────────────────────────────────
    # GET  /api/reviews/              → approved reviews (public)
    # POST /api/reviews/              → submit a review (public, pending approval)
    # GET  /api/reviews/admin/        → all reviews (super_admin)
    # PATCH/DELETE /api/reviews/admin/<id>/  → approve or delete (super_admin)
    path('reviews/', views.review_list, name='review_list'),
    path('reviews/admin/', views.review_admin_list, name='review_admin_list'),
    path('reviews/admin/<uuid:review_id>/', views.review_admin_detail, name='review_admin_detail'),
]
