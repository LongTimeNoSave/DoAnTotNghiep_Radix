from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RepairOrderViewSet

router = DefaultRouter()
router.register(r'orders', RepairOrderViewSet, basename='order')

urlpatterns = [
    path('', include(router.urls)),
]
