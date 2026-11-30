import random
import uuid
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from orders.models import RepairOrder
from users.models import TechnicianProfile


class Review(models.Model):
    """Đánh giá của khách hàng cho kỹ thuật viên sau khi hoàn tất đơn hàng."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(RepairOrder, on_delete=models.CASCADE, related_name='review')
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews_given'
    )
    technician = models.ForeignKey(
        TechnicianProfile, on_delete=models.CASCADE, related_name='reviews_received'
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField(blank=True, default='')
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Review {self.rating}★ for {self.technician.user.full_name}"


def generate_dispute_code():
    return f"DSP-{random.randint(100, 999)}"


class Dispute(models.Model):
    """Khiếu nại tranh chấp giữa khách hàng và kỹ thuật viên."""

    STATUS_CHOICES = (
        ('pending', 'Chờ xử lý'),
        ('in_review', 'Đang xem xét'),
        ('resolved', 'Đã giải quyết'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    dispute_code = models.CharField(max_length=20, unique=True, default=generate_dispute_code)
    order = models.ForeignKey(RepairOrder, on_delete=models.CASCADE, related_name='disputes')
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='disputes_opened'
    )
    technician = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='disputes_against',
    )
    issue_type = models.CharField(max_length=150)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    resolution_note = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.dispute_code} ({self.status})"
