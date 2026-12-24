import json
import re
from datetime import datetime, timedelta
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

SCHEDULE_BUFFER_MINUTES = 120
SAFE_IMAGE_DATA_RE = re.compile(r'^data:image/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$', re.IGNORECASE)


def _is_safe_image_uri(uri: str) -> bool:
    """Chỉ chấp nhận data URI ảnh raster (jpeg/png/webp) hoặc URL http(s) — chặn svg/javascript."""
    if not uri:
        return True
    if SAFE_IMAGE_DATA_RE.match(uri):
        return True
    lower = uri.lower()
    if lower.startswith('https://') or lower.startswith('http://'):
        return True
    return False


def _parse_scheduled_dt(scheduled_time):
    raw = (scheduled_time or '').strip()
    if not raw:
        return None
    m_iso = re.search(r'(\d{4})-(\d{1,2})-(\d{1,2})[T\s](\d{1,2}):(\d{2})', raw)
    if m_iso:
        y, mo, d, hh, mm = map(int, m_iso.groups())
        return datetime(y, mo, d, hh, mm)

    lower = raw.lower()
    m_time = re.search(r'(\d{1,2})[:h](\d{2})', lower)
    if m_time:
        hh, mm = int(m_time.group(1)), int(m_time.group(2))
        if ('chiều' in lower or 'tối' in lower) and hh < 12:
            hh += 12
        now_local = timezone.localtime(timezone.now())
        base = datetime(now_local.year, now_local.month, now_local.day, hh, mm)
        m_dmy = re.search(r'(\d{1,2})/(\d{1,2})(?:/(\d{4}))?', lower)
        if m_dmy:
            day_v, mon_v = int(m_dmy.group(1)), int(m_dmy.group(2))
            yr_v = int(m_dmy.group(3)) if m_dmy.group(3) else now_local.year
            base = datetime(yr_v, mon_v, day_v, hh, mm)
        elif 'ngày mai' in lower or 'mai' in lower:
            base += timedelta(days=1)
        elif 'ngày kia' in lower or 'mốt' in lower:
            base += timedelta(days=2)
        return base
    return None


def _check_schedule_conflict(target_order, existing_orders):
    if not existing_orders:
        return None

    now_local = timezone.localtime(timezone.now()).replace(tzinfo=None)
    if target_order.urgency != 'scheduled':
        for existing in existing_orders:
            if existing.status == 'in_progress' or existing.urgency != 'scheduled':
                return (
                    f'Bạn đang xử lý ca cấp tốc #{existing.order_number}. '
                    'Vui lòng báo hoàn thành ca hiện tại trước khi nhận thêm đơn cấp tốc.'
                )
            existing_dt = _parse_scheduled_dt(existing.scheduled_time)
            if existing_dt:
                diff_min = abs((existing_dt - now_local).total_seconds()) / 60.0
                if diff_min < SCHEDULE_BUFFER_MINUTES:
                    return (
                        f'Bạn sắp đến giờ lịch hẹn #{existing.order_number} ({existing.scheduled_time}). '
                        'Cần khoảng đệm tối thiểu 2 giờ cho đơn cấp tốc.'
                    )
        return None

    target_dt = _parse_scheduled_dt(target_order.scheduled_time)
    target_norm = (target_order.scheduled_time or '').strip().lower()

    for existing in existing_orders:
        if existing.urgency == 'scheduled':
            existing_dt = _parse_scheduled_dt(existing.scheduled_time)
            if target_dt and existing_dt:
                diff_min = abs((target_dt - existing_dt).total_seconds()) / 60.0
                if diff_min < SCHEDULE_BUFFER_MINUTES:
                    return (
                        f'Trùng khung giờ với lịch hẹn #{existing.order_number} ({existing.scheduled_time}). '
                        'Hai lịch hẹn cần cách nhau tối thiểu 2 giờ.'
                    )
            elif target_norm and target_norm == (existing.scheduled_time or '').strip().lower():
                return (
                    f'Trùng thời gian hẹn ({existing.scheduled_time}) với đơn #{existing.order_number}.'
                )
        else:
            if target_dt:
                diff_from_now = (target_dt - now_local).total_seconds() / 60.0
                if -30 <= diff_from_now < SCHEDULE_BUFFER_MINUTES:
                    return (
                        f'Lịch hẹn #{target_order.order_number} ({target_order.scheduled_time}) quá sát ca cấp tốc '
                        f'#{existing.order_number} đang thực hiện (cần cách tối thiểu 2 giờ).'
                    )
    return None


class RepairOrderViewSet(viewsets.ModelViewSet):
    """API quản lý vòng đời đơn hàng 5 bước và Chat trực tiếp."""

    permission_classes = [IsAuthenticated]
    # Chặn PUT/PATCH/DELETE trực tiếp để chống BOLA sửa giá/xóa đơn; mọi chuyển trạng thái đi qua @action
    http_method_names = ['get', 'post', 'head', 'options']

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

        urgency = serializer.validated_data.get('urgency', 'immediate')
        category = serializer.validated_data.get('category')
        if urgency == 'immediate' and category is not None:
            existing_immediate = RepairOrder.objects.filter(
                customer=request.user,
                category=category,
                urgency='immediate',
                status__in=['pending', 'accepted', 'in_progress', 'completed'],
            ).order_by('-created_at').first()
            if existing_immediate:
                return Response(
                    {
                        'detail': (
                            f'Bạn đang có đơn cấp tốc #{existing_immediate.order_number} '
                            f'cho hạng mục {category.name} chưa hoàn tất. '
                            'Vui lòng hoàn tất hoặc hủy đơn hiện tại trước khi đặt thêm đơn cấp tốc cùng hạng mục '
                            '(hoặc chọn chế độ Hẹn giờ trước).'
                        ),
                        'existing_order_id': str(existing_immediate.id),
                        'existing_order_number': existing_immediate.order_number,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        tech = serializer.validated_data.get('technician')
        if tech and urgency != 'scheduled':
            tech_busy = RepairOrder.objects.filter(
                technician=tech,
                status__in=('accepted', 'in_progress'),
            ).exclude(urgency='scheduled', status='accepted').exists()
            if tech_busy:
                return Response(
                    {'detail': f'Kỹ thuật viên {tech.full_name} hiện đang bận xử lý đơn cấp tốc khác.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        initial_status = 'accepted' if tech else 'pending'
        accepted_at = timezone.now() if tech else None

        order = serializer.save(
            customer=request.user,
            status=initial_status,
            accepted_at=accepted_at,
        )

        if tech:
            if urgency != 'scheduled':
                tech_profile = getattr(tech, 'technician_profile', None)
                if tech_profile and tech_profile.is_available:
                    tech_profile.is_available = False
                    tech_profile.save(update_fields=['is_available'])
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

        existing_active = list(
            RepairOrder.objects.filter(
                technician=request.user, status__in=('accepted', 'in_progress')
            ).exclude(pk=order.pk)
        )
        conflict_msg = _check_schedule_conflict(order, existing_active)
        if conflict_msg:
            return Response(
                {'detail': conflict_msg},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.technician = request.user
        order.status = 'accepted'
        order.accepted_at = timezone.now()
        order.save(update_fields=['technician', 'status', 'accepted_at'])

        tech_profile, _ = TechnicianProfile.objects.get_or_create(user=request.user)
        tech_profile.acceptance_rate = min(100.0, round(tech_profile.acceptance_rate + 0.5, 2))
        update_fields = ['acceptance_rate']
        if order.urgency != 'scheduled':
            tech_profile.is_available = False
            update_fields.append('is_available')
        tech_profile.save(update_fields=update_fields)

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

        other_in_progress = (
            RepairOrder.objects.filter(technician=request.user, status='in_progress')
            .exclude(pk=order.pk)
            .first()
        )
        if other_in_progress:
            return Response(
                {
                    'detail': (
                        f'Bạn đang thi công đơn #{other_in_progress.order_number}. '
                        'Vui lòng báo hoàn thành đơn hiện tại trước khi bắt đầu ca khác.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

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

        # Tự động mở lại trạng thái Rảnh nếu thợ không còn ca cấp tốc / đang thi công nào khác
        tech_profile = getattr(request.user, 'technician_profile', None)
        if tech_profile:
            still_busy = (
                RepairOrder.objects.filter(technician=request.user, status='in_progress').exists()
                or RepairOrder.objects.filter(
                    technician=request.user, status='accepted', urgency='immediate'
                ).exists()
            )
            if not still_busy and not tech_profile.is_available:
                tech_profile.is_available = True
                tech_profile.save(update_fields=['is_available'])

        return Response(RepairOrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        """Khách hàng thanh toán (Tiền mặt / VietQR), nghiệm thu & kích hoạt bảo hành 30 ngày."""
        order = self.get_object()
        if order.customer != request.user or order.status != 'completed':
            return Response({'detail': 'Đơn hàng chưa sẵn sàng nghiệm thu.'}, status=400)

        method = request.data.get('payment_method')
        if method in ('cash', 'bank_transfer'):
            order.payment_method = method

        ref = (request.data.get('payment_reference') or '').strip()
        prefix = 'VQR' if order.payment_method == 'bank_transfer' else 'TM'
        order.payment_reference = ref or f"{prefix}-{order.order_number}"
        order.payment_status = 'paid'
        order.paid_at = timezone.now()

        order.status = 'finished'
        order.activate_warranty()
        order.save(
            update_fields=[
                'payment_method',
                'payment_status',
                'payment_reference',
                'paid_at',
                'status',
                'warranty_code',
                'warranty_expires_at',
            ]
        )

        method_label = (
            'Chuyển khoản VietQR 24/7'
            if order.payment_method == 'bank_transfer'
            else 'Tiền mặt tại nhà'
        )
        OrderMessage.objects.create(
            order=order,
            sender_name='Hệ thống RADIX',
            is_system=True,
            text=(
                f"Khách hàng đã xác nhận thanh toán ({method_label} · Mã GD {order.payment_reference}) "
                f"và kích hoạt Phiếu Bảo hành điện tử 30 ngày #{order.warranty_code}."
            ),
        )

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

        # Nếu đơn cấp tốc đã có thợ nhận bị hủy -> mở lại trạng thái Rảnh cho thợ nếu không còn ca đang chạy
        if order.technician and order.urgency != 'scheduled':
            tech_profile = getattr(order.technician, 'technician_profile', None)
            if tech_profile and not tech_profile.is_available:
                has_other_active = RepairOrder.objects.filter(
                    technician=order.technician,
                    status__in=('accepted', 'in_progress'),
                ).exclude(pk=order.pk).exclude(urgency='scheduled', status='accepted').exists()
                if not has_other_active:
                    tech_profile.is_available = True
                    tech_profile.save(update_fields=['is_available'])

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
        image_url = (request.data.get('image_url') or '').strip()
        if not text and not image_url:
            return Response(
                {'text': ['Vui lòng nhập nội dung tin nhắn hoặc đính kèm ảnh hiện trường.']},
                status=400,
            )
        if len(image_url) > 3_500_000:
            return Response(
                {'image_url': ['Ảnh đính kèm quá lớn. Vui lòng chọn ảnh dung lượng nhỏ hơn.']},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if image_url and not _is_safe_image_uri(image_url):
            return Response(
                {'image_url': ['Định dạng ảnh không hợp lệ. Chỉ chấp nhận ảnh JPEG, PNG, WEBP hoặc liên kết HTTP(S).']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        msg = OrderMessage.objects.create(
            order=order,
            sender=request.user,
            sender_name=request.user.full_name,
            text=text,
            image_url=image_url,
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
