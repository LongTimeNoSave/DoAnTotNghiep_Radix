from django.db.models.deletion import ProtectedError
from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from orders.models import ServiceCategory
from users.permissions import IsAdminRole
from .serializers import ServiceCategorySerializer


class ServiceCategoryViewSet(viewsets.ModelViewSet):
    """API danh mục dịch vụ & khoảng giá tham khảo (Public đọc, Admin CRUD)."""

    queryset = ServiceCategory.objects.all()
    serializer_class = ServiceCategorySerializer
    lookup_field = 'code'

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminRole()]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            self.perform_destroy(instance)
        except ProtectedError:
            return Response(
                {
                    'detail': (
                        f'Không thể xóa hạng mục "{instance.name}" vì đang có đơn hàng '
                        'hoặc lịch sử sửa chữa gắn với hạng mục này.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)
