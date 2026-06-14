from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # ── Auth ────────────────────────────────────────────────────────────────────
    # POST /api/auth/register/       → guest self-registration
    # POST /api/auth/login/          → returns access + refresh tokens
    # POST /api/auth/token/refresh/  → get a new access token using refresh token
    # GET/PUT /api/auth/profile/     → view or update own profile
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', views.profile, name='profile'),

    # ── User management (super_admin only) ──────────────────────────────────────
    # GET  /api/auth/users/                    → list all users (filter ?role=customer)
    # POST /api/auth/users/create-manager/     → create a manager account
    # PUT  /api/auth/users/<id>/role/          → change role or active status
    path('users/', views.user_list, name='user_list'),
    path('users/create-manager/', views.create_manager, name='create_manager'),
    path('users/<uuid:user_id>/role/', views.update_user_role, name='update_user_role'),

    # ── Staff ────────────────────────────────────────────────────────────────────
    # GET    /api/auth/staff/              → list active staff (filter ?department=housekeeping)
    # POST   /api/auth/staff/create/       → add a staff profile (super_admin)
    # PUT    /api/auth/staff/<id>/update/  → edit staff details (super_admin)
    # DELETE /api/auth/staff/<id>/delete/  → remove staff profile (super_admin)
    path('staff/', views.staff_list, name='staff_list'),
    path('staff/create/', views.staff_create, name='staff_create'),
    path('staff/<uuid:staff_id>/update/', views.staff_update, name='staff_update'),
    path('staff/<uuid:staff_id>/delete/', views.staff_delete, name='staff_delete'),

    # ── Notifications ────────────────────────────────────────────────────────────
    # GET /api/auth/notifications/           → user's notifications (filter ?unread=true)
    # PUT /api/auth/notifications/<id>/read/ → mark one as read
    # PUT /api/auth/notifications/read-all/  → mark all as read
    path('notifications/', views.notification_list, name='notification_list'),
    path('notifications/<uuid:notification_id>/read/', views.notification_mark_read, name='notification_mark_read'),
    path('notifications/read-all/', views.notification_mark_all_read, name='notification_mark_all_read'),

    # ── Audit Log (super_admin only) ─────────────────────────────────────────────
    # GET /api/auth/audit-log/   → full audit trail (filter ?model=Booking&action=update)
    path('audit-log/', views.audit_log_list, name='audit_log_list'),
]
