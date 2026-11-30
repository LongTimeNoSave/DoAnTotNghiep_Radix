from rest_framework import serializers
from .models import AlgorithmWeightConfig


class AlgorithmWeightConfigSerializer(serializers.ModelSerializer):
    category_code = serializers.CharField(source='category.code', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = AlgorithmWeightConfig
        fields = (
            'category_code',
            'category_name',
            'w1_distance',
            'w2_reputation',
            'w3_acceptance',
            'w4_availability',
            'max_radius_km',
            'updated_at',
        )

    def validate(self, attrs):
        w1 = attrs.get('w1_distance', getattr(self.instance, 'w1_distance', 0))
        w2 = attrs.get('w2_reputation', getattr(self.instance, 'w2_reputation', 0))
        w3 = attrs.get('w3_acceptance', getattr(self.instance, 'w3_acceptance', 0))
        w4 = attrs.get('w4_availability', getattr(self.instance, 'w4_availability', 0))
        if any(w < 0 for w in (w1, w2, w3, w4)):
            raise serializers.ValidationError('Các trọng số không được âm.')
        if abs((w1 + w2 + w3 + w4) - 1.0) > 1e-4:
            raise serializers.ValidationError(
                'Tổng 4 trọng số (w1 + w2 + w3 + w4) phải bằng 1.0.'
            )
        return attrs
