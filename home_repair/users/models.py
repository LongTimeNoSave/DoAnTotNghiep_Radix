import uuid
from django.contrib.auth.models import AbstractUser
from django.contrib.gis.db import models as gis_models
from django.contrib.gis.geos import Point
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = (
        ('customer', 'Customer'),
        ('technician', 'Technician'),
        ('admin', 'Admin'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    phone = models.CharField(max_length=20, blank=True, null=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    avatar_url = models.URLField(max_length=500, blank=True, null=True)

    @property
    def full_name(self):
        combined = f"{self.first_name} {self.last_name}".strip()
        return combined or self.username

    def __str__(self):
        return f"{self.username} ({self.role})"


class TechnicianProfile(models.Model):
    APPROVAL_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    )

    user = models.OneToOneField(
        User, on_delete=models.CASCADE, primary_key=True, related_name='technician_profile'
    )
    specialty = models.CharField(max_length=150, default='Kỹ thuật viên sửa chữa tại nhà')
    categories = models.ManyToManyField(
        'orders.ServiceCategory', related_name='technicians', blank=True
    )
    experience_years = models.PositiveIntegerField(default=1)
    address = models.CharField(max_length=255, blank=True, default='TP. Đà Nẵng')
    latitude = models.FloatField(blank=True, null=True)
    longitude = models.FloatField(blank=True, null=True)
    location = gis_models.PointField(srid=4326, geography=True, blank=True, null=True)
    operating_areas = models.JSONField(default=list, blank=True)
    certificates = models.JSONField(default=list, blank=True)
    is_available = models.BooleanField(default=True)
    approval_status = models.CharField(
        max_length=20, choices=APPROVAL_CHOICES, default='pending'
    )
    rejection_reason = models.TextField(blank=True, default='')
    acceptance_rate = models.FloatField(default=100.0)
    reputation_score = models.FloatField(default=5.0)
    reviews_count = models.PositiveIntegerField(default=0)
    completed_jobs = models.PositiveIntegerField(default=0)

    def save(self, *args, **kwargs):
        if self.latitude is not None and self.longitude is not None:
            self.location = Point(float(self.longitude), float(self.latitude), srid=4326)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Technician: {self.user.email} ({self.approval_status})"


class CustomerProfile(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, primary_key=True, related_name='customer_profile'
    )
    address = models.CharField(max_length=255, blank=True, null=True)
    latitude = models.FloatField(blank=True, null=True)
    longitude = models.FloatField(blank=True, null=True)
    location = gis_models.PointField(srid=4326, geography=True, blank=True, null=True)
    favorite_technicians = models.ManyToManyField(
        TechnicianProfile, related_name='favorited_by', blank=True
    )

    def save(self, *args, **kwargs):
        if self.latitude is not None and self.longitude is not None:
            self.location = Point(float(self.longitude), float(self.latitude), srid=4326)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Customer: {self.user.email}"
