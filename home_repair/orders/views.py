import json
from django.http import StreamingHttpResponse
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from users.models import TechnicianProfile
from .models import RepairOrder, OrderMessage
from .serializers import (
    RepairOrderSerializer,
    RepairOrderCreateSerializer,
    OrderMessageSerializer,
)


class RepairOrderViewSet(viewsets.ModelViewSet):
    """API quản lý vòng đời đơn hàng 5 bước và Chat trực tiếp."""

    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return RepairOrderCreateSerializer
        return RepairOrderSerializer

    def get_queryset(self):
        user = self.request.user
        base_qs = RepairOrder.objects.select_related('customer', 'technician', 'category')

        if user.role == 'admin' or user.is_superuser:
            return base_qs
        if user.role == 'technician':
            tech_profile = getattr(user, 'technician_profile', None)
            cat_ids = tech_profile.categories.values_list('id', flat=True) if tech_profile else []
            return base_qs.filter(technician=user) | base_qs.filter(
                status='pending', technician__isnull=True, category_id__in=cat_ids
            )
        return base_qs.filter(customer=user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        tech = serializer.validated_data.get('technician')
        initial_status = 'accepted' if tech else 'pending'
        accepted_at = timezone.now() if tech else None

        order = serializer.save(
            customer=request.user,
            status=initial_status,
            accepted_at=accepted_at,
        )

        if tech:
            OrderMessage.objects.create(
                order=order,
                sender_name='Hệ thống RADIX',
                is_system=True,
                text=f"Kỹ thuật viên {tech.full_name} đã tiếp nhận đơn #{order.order_number}. Vui lòng trao đổi trực tiếp tại đây.",
            )

        return Response(RepairOrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        order = self.get_object()
        if request.user.role != 'technician':
            return Response({'detail': 'Chỉ kỹ thuật viên mới có thể nhận đơn.'}, status=403)
        if order.status != 'pending':
            return Response({'detail': 'Đơn hàng không ở trạng thái chờ nhận.'}, status=400)

        order.technician = request.user
        order.status = 'accepted'
        order.accepted_at = timezone.now()
        order.save(update_fields=['technician', 'status', 'accepted_at'])

        tech_profile, _ = TechnicianProfile.objects.get_or_create(user=request.user)
        tech_profile.acceptance_rate = min(100.0, round(tech_profile.acceptance_rate + 0.5, 2))
        tech_profile.save(update_fields=['acceptance_rate'])

        OrderMessage.objects.create(
            order=order,
            sender_name='Hệ thống RADIX',
            is_system=True,
            text=f"Thợ {request.user.full_name} đã nhận đơn và đang di chuyển tới địa chỉ của bạn.",
        )
        return Response(RepairOrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def decline(self, request, pk=None):
        order = self.get_object()
        if request.user.role != 'technician':
            return Response({'detail': 'Chỉ kỹ thuật viên mới có thể từ chối.'}, status=403)

        tech_profile, _ = TechnicianProfile.objects.get_or_create(user=request.user)
        tech_profile.acceptance_rate = max(0.0, round(tech_profile.acceptance_rate - 2.0, 2))
        tech_profile.save(update_fields=['acceptance_rate'])

        if order.technician == request.user and order.status == 'accepted':
            order.technician = None
            order.status = 'pending'
            order.accepted_at = None
            order.save(update_fields=['technician', 'status', 'accepted_at'])

        return Response({'message': 'Đã từ chối đơn hàng.', 'acceptance_rate': tech_profile.acceptance_rate})

    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        order = self.get_object()
        if request.user.role != 'technician':
            return Response({'detail': 'Chỉ kỹ thuật viên mới có thể thực hiện thao tác này.'}, status=403)
        if order.technician is None and order.status == 'pending':
            order.technician = request.user
            order.accepted_at = timezone.now()
        elif order.technician != request.user or order.status not in ('accepted', 'in_progress'):
            return Response({'detail': 'Không thể bắt đầu thực hiện đơn này.'}, status=400)

        order.status = 'in_progress'
        order.started_at = order.started_at or timezone.now()
        order.save(update_fields=['technician', 'accepted_at', 'status', 'started_at'])

        # Tự động chuyển trạng thái thợ sang Đang bận khi đang thi công tại nhà khách
        tech_profile = getattr(request.user, 'technician_profile', None)
        if tech_profile and tech_profile.is_available:
            tech_profile.is_available = False
            tech_profile.save(update_fields=['is_available'])

        return Response(RepairOrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        order = self.get_object()
        if request.user.role != 'technician':
            return Response({'detail': 'Chỉ kỹ thuật viên mới có thể báo hoàn thành.'}, status=403)
        if order.technician is None and order.status == 'pending':
            order.technician = request.user
            order.accepted_at = timezone.now()
        elif order.technician != request.user or order.status not in ('accepted', 'in_progress'):
            return Response({'detail': 'Chỉ kỹ thuật viên phụ trách mới có thể báo hoàn thành đơn này.'}, status=400)

        try:
            final_price_int = int(float(request.data.get('final_price', 0)))
        except (TypeError, ValueError):
            return Response({'final_price': ['Chi phí thực tế không hợp lệ.']}, status=400)

        if final_price_int < 0:
            return Response({'final_price': ['Chi phí thực tế không được âm.']}, status=400)

        price_note = (request.data.get('price_note') or '').strip()

        if order.category and final_price_int > order.category.max_price and not price_note:
            return Response(
                {
                    'price_note': [
                        f'Chi phí vượt trần khung giá niêm yết ({order.category.max_price:,} đ). Vui lòng nhập giải trình vật tư/linh kiện phát sinh đã thống nhất với khách.'
                    ]
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not order.started_at:
            order.started_at = timezone.now()
        order.final_price = final_price_int
        order.price_note = price_note
        order.status = 'completed'
        order.completed_at = timezone.now()
        order.save(update_fields=['technician', 'accepted_at', 'status', 'started_at', 'completed_at', 'final_price', 'price_note'])

        OrderMessage.objects.create(
            order=order,
            sender_name='Hệ thống RADIX',
            is_system=True,
            text=f"Kỹ thuật viên {request.user.full_name} đã báo hoàn thành công việc với chi phí nghiệm thu {final_price_int:,} đ.".replace(',', '.'),
        )

        # Tự động mở lại trạng thái Rảnh nếu thợ không còn ca đang sửa nào khác
        tech_profile = getattr(request.user, 'technician_profile', None)
        if tech_profile:
            still_busy = RepairOrder.objects.filter(
                technician=request.user, status='in_progress'
            ).exists()
            if not still_busy and not tech_profile.is_available:
                tech_profile.is_available = True
                tech_profile.save(update_fields=['is_available'])

        return Response(RepairOrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        """Khách hàng nghiệm thu hoàn tất, kích hoạt bảo hành 30 ngày & đánh giá."""
        order = self.get_object()
        if order.customer != request.user or order.status != 'completed':
            return Response({'detail': 'Đơn hàng chưa sẵn sàng nghiệm thu.'}, status=400)

        order.status = 'finished'
        order.activate_warranty()
        order.save(update_fields=['status', 'warranty_code', 'warranty_expires_at'])

        if order.technician:
            tech_profile = getattr(order.technician, 'technician_profile', None)
            if tech_profile:
                tech_profile.completed_jobs += 1
                tech_profile.save(update_fields=['completed_jobs'])

        return Response(RepairOrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        order = self.get_object()
        if order.customer != request.user and request.user.role != 'admin':
            return Response({'detail': 'Không có quyền hủy đơn.'}, status=403)
        if order.status not in ('pending', 'accepted'):
            return Response({'detail': 'Không thể hủy đơn đang thực hiện hoặc đã hoàn thành.'}, status=400)

        cancel_reason = (request.data.get('cancel_reason') or '').strip()
        if not cancel_reason:
            return Response(
                {'cancel_reason': ['Vui lòng nêu rõ lý do hủy đơn hàng.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = 'cancelled'
        order.cancel_reason = cancel_reason
        order.cancelled_at = timezone.now()
        order.save(update_fields=['status', 'cancel_reason', 'cancelled_at'])

        OrderMessage.objects.create(
            order=order,
            sender_name='Hệ thống RADIX',
            is_system=True,
            text=f"Khách hàng {request.user.full_name} đã hủy đơn hàng. Lý do: {cancel_reason}",
        )
        return Response(RepairOrderSerializer(order).data)

    @action(detail=True, methods=['get', 'post'])
    def messages(self, request, pk=None):
        order = self.get_object()
        if request.user not in (order.customer, order.technician) and request.user.role != 'admin':
            return Response({'detail': 'Bạn không có quyền truy cập phòng chat đơn này.'}, status=403)

        if request.method == 'GET':
            msgs = order.messages.all()
            return Response(OrderMessageSerializer(msgs, many=True).data)

        text = (request.data.get('text') or '').strip()
        if not text:
            return Response({'text': ['Nội dung tin nhắn không được để trống.']}, status=400)

        msg = OrderMessage.objects.create(
            order=order,
            sender=request.user,
            sender_name=request.user.full_name,
            text=text,
        )
        return Response(OrderMessageSerializer(msg).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'])
    def stream(self, request, pk=None):
        """SSE endpoint trả về snapshot trạng thái đơn hàng & tin nhắn mới nhất."""
        order = self.get_object()

        def event_stream():
            payload = {
                'order_number': order.order_number,
                'status': order.status,
                'messages_count': order.messages.count(),
            }
            yield f"data: {json.dumps(payload)}\n\n"

        return StreamingHttpResponse(event_stream(), content_type='text/event-stream')
