import random
import uuid
from datetime import timedelta
from django.conf import settings
from django.contrib.gis.db import models as gis_models
from django.contrib.gis.geos import Point
from django.db import models
from django.utils import timezone


class ServiceCategory(models.Model):
    """Danh mục dịch vụ sửa chữa và khung giá tham khảo niêm yết."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.SlugField(max_length=50, unique=True, default='general')
    name = models.CharField(max_length=100)
    icon = models.CharField(max_length=50, default='Wrench')
    description = models.TextField(blank=True, null=True)
    min_price = models.PositiveIntegerField(default=150000)
    max_price = models.PositiveIntegerField(default=500000)
    unit = models.CharField(max_length=40, default='lần sửa')
    popular_services = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


def generate_order_number():
    return f"RDX-{random.randint(1000, 9999)}"


class RepairOrder(models.Model):
    """Đơn hàng sửa chữa với máy trạng thái 5 bước và bảo hành điện tử."""

    STATUS_CHOICES = (
        ('pending', 'Chờ xác nhận'),
        ('accepted', 'Đã nhận'),
        ('in_progress', 'Đang thực hiện'),
        ('completed', 'Hoàn thành'),
        ('finished', 'Hoàn tất & Bảo hành'),
        ('cancelled', 'Đã hủy'),
    )
    URGENCY_CHOICES = (
        ('immediate', 'Cấp tốc 15-30 phút'),
        ('scheduled', 'Hẹn giờ cụ thể'),
    )
    PAYMENT_METHOD_CHOICES = (
        ('cash', 'Tiền mặt sau khi sửa'),
        ('bank_transfer', 'Chuyển khoản VietQR 24/7'),
    )
    PAYMENT_STATUS_CHOICES = (
        ('unpaid', 'Chưa thanh toán'),
        ('paid', 'Đã thanh toán'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order_number = models.CharField(max_length=20, unique=True, default=generate_order_number)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='customer_orders'
    )
    technician = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='technician_orders',
    )
    category = models.ForeignKey(
        ServiceCategory, on_delete=models.PROTECT, related_name='orders'
    )
    service_title = models.CharField(max_length=200)
    description = models.TextField()
    customer_address = models.CharField(max_length=255)
    latitude = models.FloatField(blank=True, null=True)
    longitude = models.FloatField(blank=True, null=True)
    location = gis_models.PointField(srid=4326, geography=True, blank=True, null=True)

    urgency = models.CharField(max_length=20, choices=URGENCY_CHOICES, default='immediate')
    scheduled_time = models.CharField(max_length=100, default='Cấp tốc 15-30 phút')
    estimated_price = models.CharField(max_length=100, blank=True, default='')
    final_price = models.PositiveIntegerField(null=True, blank=True)
    price_note = models.TextField(blank=True, default='')
    payment_method = models.CharField(
        max_length=20, choices=PAYMENT_METHOD_CHOICES, default='cash'
    )
    payment_status = models.CharField(
        max_length=20, choices=PAYMENT_STATUS_CHOICES, default='unpaid'
    )
    payment_reference = models.CharField(max_length=100, blank=True, default='')
    paid_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    warranty_code = models.CharField(max_length=30, blank=True, default='')
    warranty_expires_at = models.DateTimeField(null=True, blank=True)
    cancel_reason = models.TextField(blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if self.latitude is not None and self.longitude is not None:
            self.location = Point(float(self.longitude), float(self.latitude), srid=4326)
        if not self.estimated_price and self.category_id:
            self.estimated_price = (
                f"{self.category.min_price:,} đ - {self.category.max_price:,} đ".replace(',', '.')
            )
        super().save(*args, **kwargs)

    def activate_warranty(self):
        self.warranty_code = f"RD-BH-{self.order_number}"
        self.warranty_expires_at = timezone.now() + timedelta(days=30)

    def __str__(self):
        return f"#{self.order_number} ({self.status})"


class OrderMessage(models.Model):
    """Tin nhắn trao đổi trực tiếp theo từng đơn hàng."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(RepairOrder, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    sender_name = models.CharField(max_length=120)
    is_system = models.BooleanField(default=False)
    text = models.TextField(blank=True, default='')
    image_url = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        preview = self.text[:30] if self.text else '[Ảnh hiện trường]'
        return f"[{self.order.order_number}] {self.sender_name}: {preview}"
