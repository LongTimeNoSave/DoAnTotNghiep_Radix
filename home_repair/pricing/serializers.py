from rest_framework import serializers
from orders.models import ServiceCategory


class ServiceCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceCategory
        fields = (
            'id',
            'code',
            'name',
            'icon',
            'description',
            'min_price',
            'max_price',
            'unit',
            'popular_services',
        )

    def validate(self, attrs):
        min_p = attrs.get('min_price', getattr(self.instance, 'min_price', 0))
        max_p = attrs.get('max_price', getattr(self.instance, 'max_price', 0))
        if min_p > max_p:
            raise serializers.ValidationError(
                {'max_price': 'Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu.'}
            )
        return attrs
