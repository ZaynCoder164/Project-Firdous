from django.contrib import admin
from django.contrib.auth import get_user_model

from .models import Staff, Notification, AuditLog

User = get_user_model()


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    """
    Admin panel for managing all user accounts.
    list_filter lets you quickly filter by role (customer/manager/super_admin)
    or active status using the sidebar on the right.
    """

    list_display = ['email', 'full_name', 'role', 'phone', 'is_active', 'created_at']
    list_filter = ['role', 'is_active']
    search_fields = ['email', 'full_name', 'phone']
    ordering = ['-created_at']


@admin.register(Staff)
class StaffAdmin(admin.ModelAdmin):
    """
    Admin panel for hotel staff profiles.
    Links each staff member to their User account.
    """

    list_display = ['user', 'department', 'position', 'hire_date', 'is_active']
    list_filter = ['department', 'is_active']
    search_fields = ['user__email', 'user__full_name', 'position']
    ordering = ['department', 'position']


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """
    Admin panel for in-app notifications.
    Useful for manually sending general announcements to users.
    """

    list_display = ['user', 'type', 'title', 'is_read', 'created_at']
    list_filter = ['type', 'is_read']
    search_fields = ['user__email', 'title']
    ordering = ['-created_at']


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    """
    Admin panel for the audit trail.
    All fields are read-only — audit logs must never be modified.
    """

    list_display = ['action', 'model_name', 'object_id', 'user', 'ip_address', 'created_at']
    list_filter = ['action', 'model_name']
    search_fields = ['user__email', 'action', 'model_name', 'object_id']
    # Marking all fields readonly prevents any accidental edits through the admin
    readonly_fields = ['id', 'user', 'action', 'model_name', 'object_id', 'old_data', 'new_data', 'ip_address', 'created_at']
    ordering = ['-created_at']
