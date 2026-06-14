from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model

from .models import Staff, Notification, AuditLog
from .serializers import (
    RegisterSerializer, LoginSerializer, UserSerializer,
    ProfileUpdateSerializer, CreateManagerSerializer,
    StaffSerializer, NotificationSerializer, AuditLogSerializer,
)
from .permissions import IsSuperAdmin, IsManagerOrSuperAdmin

User = get_user_model()


# ═══════════════════════════════════════════════════════════
# AUTH
# ═══════════════════════════════════════════════════════════

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Guest self-registration — always creates a customer account."""
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({
            'message': 'Account created successfully.',
            'user': UserSerializer(user).data,
        }, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """
    Email + password login.
    Returns access token (12h) + refresh token (7 days) + user profile.
    Frontend stores these in localStorage and sends access token as Bearer header.
    """
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = authenticate(
            request,
            username=serializer.validated_data['email'],
            password=serializer.validated_data['password'],
        )
        if user is None:
            return Response(
                {'error': 'Invalid email or password.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        if not user.is_active:
            return Response(
                {'error': 'Account is deactivated.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserSerializer(user).data,
        })
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile(request):
    """
    GET  → return the logged-in user's profile
    PUT  → update name / phone / avatar (email and role are excluded)
    """
    if request.method == 'GET':
        return Response(UserSerializer(request.user).data)

    serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(UserSerializer(request.user).data)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


# ═══════════════════════════════════════════════════════════
# USER MANAGEMENT (super_admin only)
# ═══════════════════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def user_list(request):
    """List all users. Filter by role: GET /api/auth/users/?role=customer"""
    role = request.query_params.get('role')
    users = User.objects.all()
    if role:
        users = users.filter(role=role)
    return Response(UserSerializer(users, many=True).data)


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def create_manager(request):
    """Create a new manager account. Role is forced to 'manager' in the serializer."""
    serializer = CreateManagerSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({
            'message': 'Manager created successfully.',
            'user': UserSerializer(user).data,
        }, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsSuperAdmin])
def update_user_role(request, user_id):
    """Change a user's role or active status. Used to promote/demote/deactivate accounts."""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

    role = request.data.get('role')
    is_active = request.data.get('is_active')

    if role and role in dict(User.ROLE_CHOICES):
        user.role = role
    if is_active is not None:
        user.is_active = is_active
    user.save()
    return Response(UserSerializer(user).data)


# ═══════════════════════════════════════════════════════════
# STAFF
# ═══════════════════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsManagerOrSuperAdmin])
def staff_list(request):
    """
    List all hotel staff.
    Filter by department: GET /api/auth/staff/?department=housekeeping
    """
    staff = Staff.objects.select_related('user').filter(is_active=True)
    department = request.query_params.get('department')
    if department:
        staff = staff.filter(department=department)
    return Response(StaffSerializer(staff, many=True).data)


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def staff_create(request):
    """
    Create a staff profile for an existing user.
    The user must already have an account — pass their user_id in the request.
    """
    serializer = StaffSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsSuperAdmin])
def staff_update(request, staff_id):
    """Update staff details — department, position, salary, active status."""
    try:
        staff = Staff.objects.get(id=staff_id)
    except Staff.DoesNotExist:
        return Response({'error': 'Staff member not found.'}, status=status.HTTP_404_NOT_FOUND)

    serializer = StaffSerializer(staff, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsSuperAdmin])
def staff_delete(request, staff_id):
    """Remove a staff profile (does not delete the user account)."""
    try:
        staff = Staff.objects.get(id=staff_id)
    except Staff.DoesNotExist:
        return Response({'error': 'Staff member not found.'}, status=status.HTTP_404_NOT_FOUND)
    staff.delete()
    return Response({'message': 'Staff member removed.'}, status=status.HTTP_204_NO_CONTENT)


# ═══════════════════════════════════════════════════════════
# NOTIFICATIONS
# ═══════════════════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notification_list(request):
    """
    Return the logged-in user's notifications, newest first.
    The frontend uses this to show the unread count badge on the bell icon.
    Filter unread only: GET /api/auth/notifications/?unread=true
    """
    notifications = Notification.objects.filter(user=request.user)
    if request.query_params.get('unread') == 'true':
        notifications = notifications.filter(is_read=False)
    return Response(NotificationSerializer(notifications, many=True).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def notification_mark_read(request, notification_id):
    """Mark a single notification as read when the user clicks it."""
    try:
        notification = Notification.objects.get(id=notification_id, user=request.user)
    except Notification.DoesNotExist:
        return Response({'error': 'Notification not found.'}, status=status.HTTP_404_NOT_FOUND)

    notification.is_read = True
    notification.save()
    return Response(NotificationSerializer(notification).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def notification_mark_all_read(request):
    """
    Mark all of the user's notifications as read at once.
    Triggered when the user clicks "Mark all as read" in the notification dropdown.
    """
    Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
    return Response({'message': 'All notifications marked as read.'})


# ═══════════════════════════════════════════════════════════
# AUDIT LOG
# ═══════════════════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def audit_log_list(request):
    """
    Super admin only: view the full audit trail.
    Filter by action or model: GET /api/auth/audit-log/?model=Booking&action=update
    Useful for investigating who changed what and when.
    """
    logs = AuditLog.objects.select_related('user').all()

    model_name = request.query_params.get('model')
    action = request.query_params.get('action')

    if model_name:
        logs = logs.filter(model_name__icontains=model_name)
    if action:
        logs = logs.filter(action__icontains=action)

    # Limit to last 500 entries to avoid huge responses
    logs = logs[:500]
    return Response(AuditLogSerializer(logs, many=True).data)
