from django.core.exceptions import ValidationError
from django.db import models
from orders.models import ServiceCategory


class AlgorithmWeightConfig(models.Model):
    """Cấu hình trọng số thuật toán ghép cặp MCDM theo từng loại dịch vụ."""

    category = models.OneToOneField(
        ServiceCategory, on_delete=models.CASCADE, related_name='weight_config'
    )
    w1_distance = models.FloatField(default=0.35)
    w2_reputation = models.FloatField(default=0.30)
    w3_acceptance = models.FloatField(default=0.20)
    w4_availability = models.FloatField(default=0.15)
    max_radius_km = models.FloatField(default=15.0)
    updated_at = models.DateTimeField(auto_now=True)

    def clean(self):
        weights = [
            self.w1_distance,
            self.w2_reputation,
            self.w3_acceptance,
            self.w4_availability,
        ]
        if any(w < 0 for w in weights):
            raise ValidationError('Các trọng số phải lớn hơn hoặc bằng 0.')
        if abs(sum(weights) - 1.0) > 1e-4:
            raise ValidationError('Tổng 4 trọng số (w1 + w2 + w3 + w4) phải bằng 1.0.')

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Weights({self.category.code}): {self.w1_distance}/{self.w2_reputation}/{self.w3_acceptance}/{self.w4_availability}"
