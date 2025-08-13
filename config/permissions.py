from django.core.exceptions import PermissionDenied

def is_second_admin(user):
    return user.is_authenticated and user.role == 'admin'

def is_staff_user(user):
    return user.is_authenticated and user.role == 'staff'

def require_superuser(user):
    if not user.is_superuser:
        raise PermissionDenied("Only the superuser may do that.")

def require_second_admin(user):
    if not (user.is_superuser or is_second_admin(user)):
        raise PermissionDenied("Only second-in-command (or superuser) may do that.")

def require_staff(user):
    if not (user.is_superuser or is_second_admin(user) or is_staff_user(user)):
        raise PermissionDenied("Only staff (or higher) may do that.")
