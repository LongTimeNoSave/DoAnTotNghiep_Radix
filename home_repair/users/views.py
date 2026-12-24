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
        # Lưu chứng chỉ cũ trước khi cập nhật để phát hiện thay đổi hồ sơ pháp lý
        prev_certs = list(serializer.instance.certificates or [])
        prev_status = serializer.instance.approval_status

        incoming_certs = serializer.validated_data.get('certificates')
        certs_changed = False
        if isinstance(incoming_certs, list):
            # Bảo mật: thợ KHÔNG được phép tự gán verified=True; mọi chứng chỉ gửi lên đều phải chờ Admin duyệt
            sanitized_certs = []
            for cert in incoming_certs:
                if isinstance(cert, dict):
                    sanitized_certs.append({**cert, 'verified': False})
                else:
                    sanitized_certs.append(cert)
            serializer.validated_data['certificates'] = sanitized_certs
            certs_changed = sanitized_certs != [
                {**c, 'verified': False} if isinstance(c, dict) else c for c in prev_certs
            ]

        instance = serializer.save()
        if prev_status == 'rejected' or (prev_status == 'approved' and certs_changed):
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


class PasswordResetRequestView(APIView):
    """POST /api/password-reset/request/ — Tạo mã OTP 6 số (hiệu lực 10 phút) và gửi qua Gmail SMTP."""

    permission_classes = [AllowAny]
    throttle_scope = 'pwd_reset'

    def post(self, request):
        import secrets
        import time
        from django.conf import settings
        from django.core.cache import cache
        from django.core.mail import send_mail
        from django.utils.html import escape

        email = (request.data.get('email') or '').strip().lower()
        if not email:
            return Response(
                {'detail': 'Vui lòng nhập địa chỉ email đã đăng ký.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cooldown_key = f"radix_pwd_reset_cd:{email}"
        if cache.get(cooldown_key):
            return Response(
                {'detail': 'Vui lòng chờ 60 giây trước khi yêu cầu gửi lại mã OTP mới.'},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if not user:
            return Response(
                {'detail': 'Không tìm thấy tài khoản đang hoạt động nào với email này.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        otp_code = f"{secrets.randbelow(900000) + 100000}"
        cache_key = f"radix_pwd_reset:{email}"
        expires_at = time.time() + 600
        cache.set(cache_key, {'otp': otp_code, 'attempts': 0, 'expires_at': expires_at}, timeout=600)
        cache.set(cooldown_key, True, timeout=60)

        safe_full_name = escape(user.full_name)
        safe_username = escape(user.username)

        subject = '[RADIX] Mã xác thực đặt lại mật khẩu tài khoản'
        plain_body = (
            f"Xin chào {user.full_name} (tài khoản: {user.username}),\n\n"
            f"Mã OTP đặt lại mật khẩu RADIX của bạn là: {otp_code}\n"
            "Mã có hiệu lực trong vòng 10 phút. Vui lòng không chia sẻ mã này cho bất kỳ ai.\n\n"
            "Trân trọng,\nHệ thống điều phối dịch vụ sửa chữa RADIX Đà Nẵng"
        )
        html_body = (
            "<div style='font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;"
            "border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;'>"
            "<h2 style='margin:0 0 8px;color:#1d4ed8;'>RADIX Repair Đà Nẵng</h2>"
            f"<p style='color:#334155;font-size:14px;'>Xin chào <strong>{safe_full_name}</strong> "
            f"(tài khoản: <code>{safe_username}</code>),</p>"
            "<p style='color:#334155;font-size:14px;'>Bạn vừa yêu cầu đặt lại mật khẩu. "
            "Vui lòng nhập mã xác thực 6 số dưới đây vào hệ thống:</p>"
            f"<div style='margin:20px 0;padding:16px;text-align:center;background:#eff6ff;"
            f"border:1px dashed #2563eb;border-radius:12px;font-size:28px;font-weight:800;"
            f"letter-spacing:8px;color:#1e3a8a;'>{otp_code}</div>"
            "<p style='color:#64748b;font-size:12px;'>Mã có hiệu lực trong <strong>10 phút</strong>. "
            "Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email này.</p></div>"
        )

        try:
            send_mail(
                subject=subject,
                message=plain_body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                html_message=html_body,
                fail_silently=False,
            )
        except Exception as exc:
            cache.delete(cooldown_key)
            return Response(
                {
                    'detail': (
                        'Không thể gửi email xác thực lúc này. '
                        'Vui lòng kiểm tra cấu hình Gmail SMTP trong file home_repair/.env.'
                    ),
                    'error': str(exc),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        smtp_enabled = bool(settings.EMAIL_HOST_USER and settings.EMAIL_HOST_PASSWORD)
        return Response(
            {
                'detail': (
                    f'Đã gửi mã OTP 6 số đến hộp thư {user.email}. Vui lòng kiểm tra (kể cả mục Spam).'
                    if smtp_enabled
                    else f'Đã tạo mã OTP cho {user.email} (chế độ Console vì chưa cấu hình .env — xem mã tại cửa sổ Backend).'
                ),
                'smtp_enabled': smtp_enabled,
            }
        )


class PasswordResetConfirmView(APIView):
    """POST /api/password-reset/confirm/ — Xác thực mã OTP 6 số và lưu mật khẩu mới."""

    permission_classes = [AllowAny]
    throttle_scope = 'pwd_reset'

    def post(self, request):
        import hmac
        import time
        from django.contrib.auth.password_validation import validate_password
        from django.core.cache import cache
        from django.core.exceptions import ValidationError as DjangoValidationError

        email = (request.data.get('email') or '').strip().lower()
        otp = (request.data.get('otp') or '').strip()
        new_password = request.data.get('new_password') or ''

        if not email or not otp or not new_password:
            return Response(
                {'detail': 'Vui lòng nhập đầy đủ email, mã OTP 6 số và mật khẩu mới.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cache_key = f"radix_pwd_reset:{email}"
        record = cache.get(cache_key)
        if not record:
            return Response(
                {'detail': 'Mã OTP đã hết hạn hoặc chưa được yêu cầu. Vui lòng gửi lại mã mới.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if record.get('attempts', 0) >= 5:
            cache.delete(cache_key)
            return Response(
                {'detail': 'Bạn đã nhập sai OTP quá 5 lần. Vui lòng yêu cầu mã mới.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not hmac.compare_digest(str(record.get('otp', '')), str(otp)):
            record['attempts'] = record.get('attempts', 0) + 1
            remaining_ttl = max(1, int(record.get('expires_at', time.time() + 60) - time.time()))
            cache.set(cache_key, record, timeout=remaining_ttl)
            return Response(
                {'detail': 'Mã OTP không chính xác. Vui lòng kiểm tra lại email.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if not user:
            return Response(
                {'detail': 'Tài khoản không tồn tại hoặc đã bị khóa.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            validate_password(new_password, user=user)
        except DjangoValidationError as exc:
            return Response(
                {'detail': ' '.join(exc.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(new_password)
        user.save(update_fields=['password'])
        cache.delete(cache_key)
        return Response(
            {
                'detail': 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay bằng mật khẩu mới.',
                'username': user.username,
            }
        )
