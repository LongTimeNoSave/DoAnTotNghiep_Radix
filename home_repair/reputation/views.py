from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from orders.models import RepairOrder
from users.models import TechnicianProfile
from users.permissions import IsAdminRole, IsCustomerRole
from .models import Review, Dispute
from .serializers import ReviewSerializer, DisputeSerializer
from .services import recalculate_technician_reputation


class ReviewCreateView(APIView):
    """Khách hàng đánh giá 1-5 sao cho đơn hàng đã hoàn tất và tự động tính lại uy tín thợ."""

    permission_classes = [IsCustomerRole]

    def post(self, request):
        order_id = request.data.get('order')
        order = get_object_or_404(RepairOrder, id=order_id, customer=request.user)
        if order.status not in ('completed', 'finished'):
            return Response(
                {'detail': 'Chỉ có thể đánh giá sau khi thợ hoàn thành công việc.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not order.technician or not hasattr(order.technician, 'technician_profile'):
            return Response({'detail': 'Đơn hàng chưa có kỹ thuật viên.'}, status=400)
        if hasattr(order, 'review'):
            return Response({'detail': 'Đơn hàng này đã được đánh giá trước đó.'}, status=400)

        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = serializer.save(
            order=order,
            customer=request.user,
            technician=order.technician.technician_profile,
        )

        new_score = recalculate_technician_reputation(order.technician.technician_profile)
        return Response(
            {'review': ReviewSerializer(review).data, 'reputation_score': new_score},
            status=status.HTTP_201_CREATED,
        )


class AdminReviewListView(generics.ListAPIView):
    """Admin xem danh sách đánh giá để kiểm duyệt."""

    serializer_class = ReviewSerializer
    permission_classes = [IsAdminRole]
    queryset = Review.objects.select_related('order', 'customer', 'technician__user').all()


class AdminReviewModerationView(APIView):
    """Admin ẩn/hiện hoặc xóa đánh giá vi phạm & kích hoạt tính lại điểm uy tín thợ."""

    permission_classes = [IsAdminRole]

    def post(self, request, review_id):
        review = get_object_or_404(Review, id=review_id)
        review.is_visible = not review.is_visible
        review.save(update_fields=['is_visible'])
        new_score = recalculate_technician_reputation(review.technician)
        return Response(
            {
                'id': str(review.id),
                'is_visible': review.is_visible,
                'reputation_score': new_score,
            }
        )

    def delete(self, request, review_id):
        review = get_object_or_404(Review, id=review_id)
        tech_profile = review.technician
        review.delete()
        new_score = recalculate_technician_reputation(tech_profile)
        return Response({'deleted': True, 'reputation_score': new_score})


class DisputeListCreateView(generics.ListCreateAPIView):
    """Khách/Thợ gửi khiếu nại và xem danh sách; Admin xem toàn bộ."""

    serializer_class = DisputeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = Dispute.objects.select_related('order', 'customer', 'technician')
        if user.role == 'admin' or user.is_superuser:
            return qs
        return qs.filter(customer=user) | qs.filter(technician=user)

    def perform_create(self, serializer):
        order = serializer.validated_data['order']
        user = self.request.user
        if user not in (order.customer, order.technician) and user.role != 'admin' and not user.is_superuser:
            raise PermissionDenied('Bạn không có quyền gửi khiếu nại cho đơn hàng của người khác.')
        serializer.save(customer=order.customer, technician=order.technician)


class AdminDisputeResolveView(APIView):
    """Admin cập nhật kết luận xử lý khiếu nại tranh chấp."""

    permission_classes = [IsAdminRole]

    def post(self, request, dispute_id):
        dispute = get_object_or_404(Dispute, id=dispute_id)
        note = (request.data.get('resolution_note') or '').strip()
        if not note:
            return Response({'resolution_note': ['Vui lòng nhập phương án xử lý.']}, status=400)

        dispute.status = 'resolved'
        dispute.resolution_note = note
        dispute.resolved_at = timezone.now()
        dispute.save(update_fields=['status', 'resolution_note', 'resolved_at'])
        return Response(DisputeSerializer(dispute).data)


class AdminDashboardStatsView(APIView):
    """Admin xem thống kê tổng quan sản lượng đơn hàng, tỷ lệ matching và doanh thu."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        total_orders = RepairOrder.objects.count()
        matched_orders = RepairOrder.objects.filter(technician__isnull=False).count()
        match_rate = round((matched_orders / total_orders) * 100, 1) if total_orders > 0 else 100.0
        total_revenue = RepairOrder.objects.filter(
            status__in=('completed', 'finished'), final_price__isnull=False
        ).aggregate(total=Sum('final_price'))['total'] or 0

        by_category = list(
            RepairOrder.objects.values('category__name').annotate(count=Count('id')).order_by('-count')
        )

        return Response(
            {
                'total_orders': total_orders,
                'matched_orders': matched_orders,
                'match_success_rate': match_rate,
                'total_revenue': total_revenue,
                'approved_technicians': TechnicianProfile.objects.filter(approval_status='approved').count(),
                'pending_approvals': TechnicianProfile.objects.filter(approval_status='pending').count(),
                'open_disputes': Dispute.objects.exclude(status='resolved').count(),
                'orders_by_category': by_category,
            }
        )
