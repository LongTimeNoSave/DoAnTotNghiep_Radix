from rest_framework import serializers
from users.models import User
from .models import RepairOrder, OrderMessage, ServiceCategory


class OrderMessageSerializer(serializers.ModelSerializer):
    sender_id = serializers.UUIDField(source='sender.id', read_only=True, allow_null=True)

    class Meta:
        model = OrderMessage
        fields = ('id', 'order', 'sender_id', 'sender_name', 'is_system', 'text', 'created_at')
        read_only_fields = ('id', 'order', 'sender_id', 'sender_name', 'is_system', 'created_at')


class RepairOrderSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    technician_name = serializers.SerializerMethodField()
    technician_phone = serializers.SerializerMethodField()
    category_code = serializers.CharField(source='category.code', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = RepairOrder
        fields = (
            'id',
            'order_number',
            'customer',
            'customer_name',
            'customer_phone',
            'technician',
            'technician_name',
            'technician_phone',
            'category',
            'category_code',
            'category_name',
            'service_title',
            'description',
            'customer_address',
            'latitude',
            'longitude',
            'urgency',
            'scheduled_time',
            'estimated_price',
            'final_price',
            'price_note',
            'status',
            'warranty_code',
            'warranty_expires_at',
            'cancel_reason',
            'created_at',
            'accepted_at',
            'started_at',
            'completed_at',
            'cancelled_at',
        )
        read_only_fields = (
            'id',
            'order_number',
            'customer',
            'status',
            'warranty_code',
            'warranty_expires_at',
            'cancel_reason',
            'created_at',
            'accepted_at',
            'started_at',
            'completed_at',
            'cancelled_at',
        )

    def get_technician_name(self, obj):
        return obj.technician.full_name if obj.technician else None

    def get_technician_phone(self, obj):
        return obj.technician.phone if obj.technician else None


class RepairOrderCreateSerializer(serializers.ModelSerializer):
    category_code = serializers.SlugRelatedField(
        source='category', slug_field='code', queryset=ServiceCategory.objects.all()
    )
    technician_id = serializers.PrimaryKeyRelatedField(
        source='technician',
        queryset=User.objects.filter(role='technician'),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = RepairOrder
        fields = (
            'category_code',
            'technician_id',
            'service_title',
            'description',
            'customer_address',
            'latitude',
            'longitude',
            'urgency',
            'scheduled_time',
        )
