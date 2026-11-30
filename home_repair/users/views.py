from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, CustomerProfile, TechnicianProfile
from .permissions import IsAdminRole, IsTechnicianRole, IsCustomerRole
from .serializers import (
    RegisterSerializer,
    ProfileSerializer,
    ChangePasswordSerializer,
    TechnicianProfileSerializer,
    UserSummarySerializer,
)


class RegisterView(generics.CreateAPIView):
    """API đăng ký tài khoản mới và tự động trả về JWT token."""

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                'message': 'Đăng ký thành công!',
                'user': {
                    'id': str(user.id),
                    'username': user.username,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'role': user.role,
                },
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                },
            },
            status=status.HTTP_201_CREATED,
        )


class ProfileView(generics.RetrieveUpdateAPIView):
    """Xem & cập nhật hồ sơ người dùng đang đăng nhập."""

    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    """Đổi mật khẩu tài khoản hiện tại."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        if not request.user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'old_password': ['Mật khẩu hiện tại không chính xác.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({'message': 'Đổi mật khẩu thành công.'})


class TechnicianListView(generics.ListAPIView):
    """Tìm kiếm thợ đã duyệt theo tên, chuyên môn, khu vực và trạng thái rảnh."""

    serializer_class = TechnicianProfileSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = (
            TechnicianProfile.objects.select_related('user')
            .prefetch_related('categories')
            .filter(approval_status='approved', user__is_active=True)
        )

        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(user__first_name__icontains=search)
                | Q(user__last_name__icontains=search)
                | Q(user__username__icontains=search)
                | Q(specialty__icontains=search)
            )

        category = self.request.query_params.get('category', '').strip()
        if category and category != 'all':
            qs = qs.filter(categories__code=category)

        available = self.request.query_params.get('available', '').lower()
        if available in ('true', '1'):
            qs = qs.filter(is_available=True)

        area = self.request.query_params.get('area', '').strip()
        results = list(qs.distinct())
        if area and area != 'all':
            results = [t for t in results if area in (t.operating_areas or [])]
        return results


class WorkerProfileUpdateView(generics.RetrieveUpdateAPIView):
    """Kỹ thuật viên cập nhật hồ sơ chuyên môn, khu vực, chứng chỉ."""

    serializer_class = TechnicianProfileSerializer
    permission_classes = [IsTechnicianRole]

    def get_object(self):
        profile, _ = TechnicianProfile.objects.get_or_create(user=self.request.user)
        return profile

    def perform_update(self, serializer):
        instance = serializer.save()
        if instance.approval_status == 'rejected':
            instance.approval_status = 'pending'
            instance.rejection_reason = ''
            instance.save(update_fields=['approval_status', 'rejection_reason'])


class WorkerAvailabilityToggleView(APIView):
    """Thợ bật/tắt trạng thái sẵn sàng nhận việc."""

    permission_classes = [IsTechnicianRole]

    def post(self, request):
        profile, _ = TechnicianProfile.objects.get_or_create(user=request.user)
        profile.is_available = not profile.is_available
        profile.save(update_fields=['is_available'])
        return Response({'is_available': profile.is_available})


class FavoriteTechniciansView(generics.ListAPIView):
    """Danh sách thợ yêu thích đã lưu của Khách hàng."""

    serializer_class = TechnicianProfileSerializer
    permission_classes = [IsCustomerRole]

    def get_queryset(self):
        profile, _ = CustomerProfile.objects.get_or_create(user=self.request.user)
        return profile.favorite_technicians.select_related('user').prefetch_related('categories')


class FavoriteTechnicianToggleView(APIView):
    """Lưu hoặc bỏ lưu thợ yêu thích."""

    permission_classes = [IsCustomerRole]

    def post(self, request, tech_id):
        customer_profile, _ = CustomerProfile.objects.get_or_create(user=request.user)
        tech_profile = get_object_or_404(TechnicianProfile, user_id=tech_id)

        if customer_profile.favorite_technicians.filter(pk=tech_profile.pk).exists():
            customer_profile.favorite_technicians.remove(tech_profile)
            is_favorited = False
        else:
            customer_profile.favorite_technicians.add(tech_profile)
            is_favorited = True

        return Response({'technician_id': str(tech_id), 'is_favorited': is_favorited})


class AdminUserListView(generics.ListAPIView):
    """Admin xem danh sách toàn bộ người dùng."""

    serializer_class = UserSummarySerializer
    permission_classes = [IsAdminRole]
    queryset = User.objects.all().order_by('-date_joined')


class AdminUserToggleActiveView(APIView):
    """Admin khóa hoặc mở khóa tài khoản người dùng."""

    permission_classes = [IsAdminRole]

    def post(self, request, user_id):
        target = get_object_or_404(User, id=user_id)
        if target == request.user:
            return Response(
                {'detail': 'Không thể tự khóa tài khoản Admin đang đăng nhập.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        target.is_active = not target.is_active
        target.save(update_fields=['is_active'])
        return Response({'id': str(target.id), 'is_active': target.is_active})


class AdminTechnicianListView(generics.ListAPIView):
    """Admin xem toàn bộ hồ sơ thợ (pending/approved/rejected)."""

    serializer_class = TechnicianProfileSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        qs = (
            TechnicianProfile.objects.select_related('user')
            .prefetch_related('categories')
            .order_by('-user__date_joined')
        )
        status_filter = self.request.query_params.get('status')
        if status_filter and status_filter != 'all':
            qs = qs.filter(approval_status=status_filter)
        return qs


class AdminTechnicianApprovalView(APIView):
    """Admin phê duyệt hoặc từ chối hồ sơ thợ kèm lý do."""

    permission_classes = [IsAdminRole]

    def post(self, request, tech_id, action):
        tech = get_object_or_404(TechnicianProfile, user_id=tech_id)
        update_fields = ['approval_status', 'rejection_reason']

        if action == 'approve':
            tech.approval_status = 'approved'
            tech.rejection_reason = ''
            incoming_certs = request.data.get('certificates')
            if isinstance(incoming_certs, list) and len(incoming_certs) > 0:
                tech.certificates = incoming_certs
                update_fields.append('certificates')
            elif isinstance(tech.certificates, list) and len(tech.certificates) > 0:
                updated_certs = []
                for cert in tech.certificates:
                    if isinstance(cert, dict):
                        updated_certs.append({**cert, 'verified': True})
                    else:
                        updated_certs.append(cert)
                tech.certificates = updated_certs
                update_fields.append('certificates')
        elif action == 'reject':
            reason = request.data.get('rejection_reason', '').strip()
            if not reason:
                return Response(
                    {'rejection_reason': ['Vui lòng nhập lý do từ chối hồ sơ.']},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            tech.approval_status = 'rejected'
            tech.rejection_reason = reason
        else:
            return Response({'detail': 'Hành động không hợp lệ.'}, status=status.HTTP_400_BAD_REQUEST)

        tech.save(update_fields=update_fields)
        return Response(TechnicianProfileSerializer(tech).data)
