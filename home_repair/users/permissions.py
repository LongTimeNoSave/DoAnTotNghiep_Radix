from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Chỉ cho phép người dùng có vai trò Admin hoặc Superuser."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.role == 'admin' or request.user.is_superuser)
        )


class IsTechnicianRole(BasePermission):
    """Chỉ cho phép Kỹ thuật viên."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == 'technician'
        )


class IsCustomerRole(BasePermission):
    """Chỉ cho phép Khách hàng."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == 'customer'
        )
