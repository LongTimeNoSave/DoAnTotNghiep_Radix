from rest_framework import viewsets
from rest_framework.permissions import AllowAny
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
