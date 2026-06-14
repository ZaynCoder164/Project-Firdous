from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import Staff, Notification, AuditLog

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """
    Read serializer for user profiles.
    Used wherever we need to return user info in API responses.
    Password is never included — write operations go through RegisterSerializer.
    """

    class Meta:
        model = User
        fields = ['id', 'full_name', 'email', 'role', 'phone', 'avatar_url',
                  'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class RegisterSerializer(serializers.Serializer):
    """
    Used for guest self-registration (/api/auth/register/).
    Always creates a user with role='customer' — guests cannot assign themselves
    a higher role through the API.
    """

    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)  # never returned in response
    full_name = serializers.CharField(max_length=255)

    def validate_email(self, value):
        # Reject duplicate emails early with a clear error message
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def create(self, validated_data):
        # create_user hashes the password — never call User.objects.create() directly for auth users
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            full_name=validated_data['full_name'],
            role='customer',
        )
        return user


class LoginSerializer(serializers.Serializer):
    """
    Used to validate login request fields before authenticating.
    The actual JWT token generation is handled in the view using SimpleJWT.
    """

    email = serializers.EmailField()
    password = serializers.CharField()


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """
    Allows a logged-in user to update only their personal info.
    Intentionally excludes role, email, and is_active — those are admin-only.
    """

    class Meta:
        model = User
        fields = ['full_name', 'phone', 'avatar_url']


class CreateManagerSerializer(serializers.Serializer):
    """
    Used by super_admin to create a new manager account.
    Sets role='manager' — the admin cannot accidentally create another super_admin here.
    """

    email = serializers.EmailField()
    password = serializers.CharField(min_length=8)
    full_name = serializers.CharField(max_length=255)
    phone = serializers.CharField(max_length=20, required=False, default='')

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            full_name=validated_data['full_name'],
            phone=validated_data.get('phone', ''),
            role='manager',
        )
        return user


class StaffSerializer(serializers.ModelSerializer):
    """
    Serializer for staff profiles.
    user is nested read-only so GET responses include full user info.
    user_id is write-only for creating/linking a staff record to an existing user.
    """

    user = UserSerializer(read_only=True)
    user_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = Staff
        fields = [
            'id', 'user', 'user_id', 'department', 'position',
            'hire_date', 'salary', 'is_active', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class NotificationSerializer(serializers.ModelSerializer):
    """
    Serializer for user notifications.
    The frontend uses is_read to show/hide the unread count badge on the bell icon.
    """

    class Meta:
        model = Notification
        fields = ['id', 'type', 'title', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']


class AuditLogSerializer(serializers.ModelSerializer):
    """
    Read-only serializer for audit logs.
    All fields are read-only — audit logs must never be edited through the API.
    user_email is a flat convenience field so the admin table can show the
    user's email without a separate lookup.
    """

    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            'id', 'user_id', 'user_email', 'action', 'model_name',
            'object_id', 'old_data', 'new_data', 'ip_address', 'created_at',
        ]
        # Every field is read-only — logs are immutable
        read_only_fields = [
            'id', 'user_id', 'user_email', 'action', 'model_name',
            'object_id', 'old_data', 'new_data', 'ip_address', 'created_at',
        ]
