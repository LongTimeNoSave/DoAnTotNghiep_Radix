from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from orders.models import OrderMessage, RepairOrder, ServiceCategory
from orders.serializers import RepairOrderSerializer
from users.permissions import IsAdminRole
from users.serializers import TechnicianProfileSerializer
from .models import AlgorithmWeightConfig
from .serializers import AlgorithmWeightConfigSerializer
from .services import recommend_technicians


class RecommendTechniciansView(APIView):
    """API đề xuất & xếp hạng thợ theo thuật toán PostGIS + MCDM."""

    permission_classes = [AllowAny]

    def post(self, request):
        category_code = request.data.get('category_code', 'electric')
        try:
            lat = float(request.data.get('latitude', 16.0544))
            lng = float(request.data.get('longitude', 108.2022))
            max_radius = request.data.get('max_radius_km')
            max_radius = float(max_radius) if max_radius is not None else None
        except (TypeError, ValueError):
            return Response(
                {'detail': 'Tọa độ hoặc bán kính tìm kiếm không hợp lệ.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        ranked, weights = recommend_technicians(category_code, lat, lng, max_radius)
        payload = []
        for item in ranked:
            tech_data = TechnicianProfileSerializer(
                item['technician'], context={'request': request}
            ).data
            tech_data['distance_km'] = item['distance_km']
            tech_data['matching_score'] = item['matching_score']
            tech_data['score_breakdown'] = item['score_breakdown']
            payload.append(tech_data)

        return Response({'weights_used': weights, 'results': payload})


class AutoDispatchOrderView(APIView):
    """API Gọi thợ tự động kiểu Grab: Quét PostGIS + MCDM, chọn thợ #1 đang rảnh và tạo đơn ngay."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        category_code = request.data.get('category_code', 'electric')
        category = get_object_or_404(ServiceCategory, code=category_code)
        try:
            lat = float(request.data.get('latitude', 16.0544))
            lng = float(request.data.get('longitude', 108.2022))
        except (TypeError, ValueError):
            return Response(
                {'detail': 'Tọa độ địa điểm không hợp lệ.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        address = request.data.get('customer_address', 'Quận Hải Châu, TP. Đà Nẵng')
        description = request.data.get(
            'description', 'Khách hàng đặt thợ nhanh qua điều phối tự động.'
        )
        service_title = request.data.get('service_title') or f"Gọi thợ nhanh: {category.name}"
        urgency = request.data.get('urgency', 'immediate')
        scheduled_time = request.data.get('scheduled_time', 'Cấp tốc 15-30 phút')
        payment_method = request.data.get('payment_method', 'cash')
        if payment_method not in ('cash', 'bank_transfer'):
            payment_method = 'cash'

        if urgency == 'immediate':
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
                            'Vui lòng theo dõi hoặc hoàn tất đơn hiện tại trước khi gọi thêm thợ cùng hạng mục.'
                        ),
                        'existing_order_id': str(existing_immediate.id),
                        'existing_order_number': existing_immediate.order_number,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        ranked, weights = recommend_technicians(category_code, lat, lng)
        available_ranked = [item for item in ranked if item['technician'].is_available]
        chosen = available_ranked[0] if available_ranked else (ranked[0] if ranked else None)

        tech_user = chosen['technician'].user if chosen else None
        order = RepairOrder.objects.create(
            customer=request.user,
            technician=tech_user,
            category=category,
            service_title=service_title,
            description=description,
            customer_address=address,
            latitude=lat,
            longitude=lng,
            urgency=urgency,
            scheduled_time=scheduled_time,
            payment_method=payment_method,
            status='accepted' if tech_user else 'pending',
            accepted_at=timezone.now() if tech_user else None,
        )

        matched_payload = None
        if chosen:
            if urgency != 'scheduled' and chosen['technician'].is_available:
                chosen['technician'].is_available = False
                chosen['technician'].save(update_fields=['is_available'])
            matched_payload = TechnicianProfileSerializer(chosen['technician']).data
            matched_payload['distance_km'] = chosen['distance_km']
            matched_payload['matching_score'] = chosen['matching_score']
            eta_minutes = max(8, round(chosen['distance_km'] * 6))
            matched_payload['eta_minutes'] = eta_minutes
            OrderMessage.objects.create(
                order=order,
                sender_name='Hệ thống RADIX',
                is_system=True,
                text=(
                    f"Đã ghép tự động kỹ thuật viên {tech_user.full_name} "
                    f"(Điểm phù hợp {chosen['matching_score']}/100 · Cách {chosen['distance_km']} km, "
                    f"dự kiến có mặt sau ~{eta_minutes} phút)."
                ),
            )

        return Response(
            {
                'order': RepairOrderSerializer(order).data,
                'matched_technician': matched_payload,
                'weights_used': weights,
            },
            status=status.HTTP_201_CREATED,
        )


class AlgorithmWeightListView(APIView):
    """Admin xem danh sách cấu hình trọng số của tất cả danh mục."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        configs = AlgorithmWeightConfig.objects.select_related('category').all()
        return Response(AlgorithmWeightConfigSerializer(configs, many=True).data)


class AlgorithmWeightDetailView(APIView):
    """Admin xem / cập nhật trọng số w1..w4 cho một danh mục."""

    permission_classes = [IsAdminRole]

    def get(self, request, category_code):
        category = get_object_or_404(ServiceCategory, code=category_code)
        cfg, _ = AlgorithmWeightConfig.objects.get_or_create(category=category)
        return Response(AlgorithmWeightConfigSerializer(cfg).data)

    def put(self, request, category_code):
        category = get_object_or_404(ServiceCategory, code=category_code)
        cfg, _ = AlgorithmWeightConfig.objects.get_or_create(category=category)
        serializer = AlgorithmWeightConfigSerializer(cfg, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
