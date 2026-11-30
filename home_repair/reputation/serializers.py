from rest_framework import serializers
from .models import Review, Dispute


class ReviewSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    technician_name = serializers.CharField(source='technician.user.full_name', read_only=True)

    class Meta:
        model = Review
        fields = (
            'id',
            'order',
            'order_number',
            'customer_name',
            'technician',
            'technician_name',
            'rating',
            'comment',
            'is_visible',
            'created_at',
        )
        read_only_fields = ('id', 'customer_name', 'technician', 'technician_name', 'is_visible', 'created_at')


class DisputeSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    technician_name = serializers.SerializerMethodField()

    class Meta:
        model = Dispute
        fields = (
            'id',
            'dispute_code',
            'order',
            'order_number',
            'customer_name',
            'technician_name',
            'issue_type',
            'description',
            'status',
            'resolution_note',
            'created_at',
            'resolved_at',
        )
        read_only_fields = ('id', 'dispute_code', 'status', 'resolution_note', 'created_at', 'resolved_at')

    def get_technician_name(self, obj):
        return obj.technician.full_name if obj.technician else None
