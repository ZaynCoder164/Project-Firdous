from django.urls import path
from . import views

urlpatterns = [
    # ── Razorpay payment flow ───────────────────────────────────────────────────
    # POST /api/payments/create-order/  → Step 1: create Razorpay order, get order_id
    # POST /api/payments/verify/        → Step 2: verify signature, confirm booking
    path('create-order/', views.create_razorpay_order, name='create_razorpay_order'),
    path('verify/', views.verify_razorpay_payment, name='verify_razorpay_payment'),

    # ── Coupons ─────────────────────────────────────────────────────────────────
    # GET    /api/payments/coupons/              → list all coupons (admin only)
    # POST   /api/payments/coupons/create/       → create a coupon (super_admin)
    # PUT    /api/payments/coupons/<id>/update/  → edit a coupon (super_admin)
    # DELETE /api/payments/coupons/<id>/delete/  → remove a coupon (super_admin)
    # POST   /api/payments/coupons/validate/     → check if a code is valid (any logged-in user)
    path('coupons/', views.coupon_list, name='coupon_list'),
    path('coupons/create/', views.coupon_create, name='coupon_create'),
    path('coupons/<uuid:coupon_id>/update/', views.coupon_update, name='coupon_update'),
    path('coupons/<uuid:coupon_id>/delete/', views.coupon_delete, name='coupon_delete'),
    path('coupons/validate/', views.coupon_validate, name='coupon_validate'),

    # ── Reviews ─────────────────────────────────────────────────────────────────
    # GET    /api/payments/reviews/        → approved reviews only (public)
    # GET    /api/payments/reviews/admin/  → all reviews including unapproved (admin)
    # POST   /api/payments/reviews/create/ → submit a review (logged-in guests)
    # DELETE /api/payments/reviews/<id>/delete/ → remove a review (super_admin)
    path('reviews/', views.review_list, name='review_list'),
    path('reviews/admin/', views.review_list_admin, name='review_list_admin'),
    path('reviews/create/', views.review_create, name='review_create'),
    path('reviews/<uuid:review_id>/delete/', views.review_delete, name='review_delete'),
]
