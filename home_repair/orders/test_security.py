from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase
from orders.models import RepairOrder, ServiceCategory
from users.models import TechnicianProfile, User


class SecurityHardeningRegressionTests(APITestCase):
    """Kiểm thử hồi quy cho 8 bản vá bảo mật từ Security Audit."""

    def setUp(self):
        cache.clear()
        self.cat = ServiceCategory.objects.create(
            code='electric', name='Điện dân dụng', min_price=150000, max_price=450000
        )
        self.customer = User.objects.create_user(
            username='sec_cust', email='sec_cust@radix.vn', password='StrongPass!123', role='customer'
        )
        self.other_customer = User.objects.create_user(
            username='sec_other', email='sec_other@radix.vn', password='StrongPass!123', role='customer'
        )
        self.tech_user = User.objects.create_user(
            username='sec_tech', email='sec_tech@radix.vn', password='StrongPass!123', role='technician'
        )
        self.tech_profile = TechnicianProfile.objects.create(
            user=self.tech_user,
            specialty='Thợ điện',
            approval_status='approved',
            is_available=True,
            certificates=[{'name': 'Thẻ An toàn điện Nhóm 3', 'expiry_date': '2028-01-01', 'verified': True}],
        )
        self.tech_profile.categories.add(self.cat)

        self.unapproved_tech = User.objects.create_user(
            username='sec_pending_tech', email='sec_pending@radix.vn', password='StrongPass!123', role='technician'
        )
        TechnicianProfile.objects.create(
            user=self.unapproved_tech,
            specialty='Thợ mới chưa duyệt',
            approval_status='pending',
            is_available=True,
        )

        self.order = RepairOrder.objects.create(
            customer=self.customer,
            technician=self.tech_user,
            category=self.cat,
            service_title='Sửa aptomat',
            customer_address='Hải Châu, Đà Nẵng',
            status='completed',
            final_price=300000,
        )

    def test_customer_cannot_patch_final_price_or_delete_order(self):
        self.client.force_authenticate(user=self.customer)
        res_patch = self.client.patch(f'/api/orders/{self.order.id}/', {'final_price': 0}, format='json')
        self.assertEqual(res_patch.status_code, 405)

        res_del = self.client.delete(f'/api/orders/{self.order.id}/')
        self.assertEqual(res_del.status_code, 405)

        self.order.refresh_from_db()
        self.assertEqual(self.order.final_price, 300000)

    def test_idor_dispute_creation_blocked_for_non_participant(self):
        self.client.force_authenticate(user=self.other_customer)
        res = self.client.post(
            '/api/disputes/',
            {
                'order': str(self.order.id),
                'issue_type': 'Báo giá sai lệch',
                'description': 'Khiếu nại giả mạo từ tài khoản khác',
            },
            format='json',
        )
        self.assertEqual(res.status_code, 403)

    def test_technician_cannot_self_verify_certificates_and_resets_approval(self):
        self.client.force_authenticate(user=self.tech_user)
        res = self.client.patch(
            '/api/worker/profile/',
            {
                'certificates': [
                    {'name': 'Thẻ An toàn điện Nhóm 3', 'expiry_date': '2032-12-31', 'verified': True}
                ]
            },
            format='json',
        )
        self.assertEqual(res.status_code, 200)
        self.tech_profile.refresh_from_db()
        self.assertEqual(self.tech_profile.approval_status, 'pending')
        self.assertFalse(self.tech_profile.certificates[0]['verified'])

    def test_direct_booking_rejects_unapproved_technician(self):
        self.client.force_authenticate(user=self.other_customer)
        res = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'technician_id': str(self.unapproved_tech.id),
                'service_title': 'Đặt thợ chưa duyệt',
                'customer_address': 'Thanh Khê, Đà Nẵng',
            },
            format='json',
        )
        self.assertEqual(res.status_code, 400)

    def test_chat_and_avatar_reject_unsafe_image_uri(self):
        self.client.force_authenticate(user=self.customer)
        res_svg = self.client.post(
            f'/api/orders/{self.order.id}/messages/',
            {'image_url': 'data:image/svg+xml;base64,PHN2Zy8+'},
            format='json',
        )
        self.assertEqual(res_svg.status_code, 400)

        res_js = self.client.post(
            f'/api/orders/{self.order.id}/messages/',
            {'image_url': 'javascript:alert(1)'},
            format='json',
        )
        self.assertEqual(res_js.status_code, 400)

        res_avatar = self.client.patch(
            '/api/profile/',
            {'avatar_url': 'javascript:alert(1)'},
            format='json',
        )
        self.assertEqual(res_avatar.status_code, 400)

    @override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
    def test_password_reset_cooldown_and_strong_password_validation(self):
        res1 = self.client.post(
            '/api/password-reset/request/',
            {'email': 'sec_cust@radix.vn'},
            format='json',
        )
        self.assertEqual(res1.status_code, 200)

        # Gửi lại ngay trong 60s phải bị chặn 429
        res2 = self.client.post(
            '/api/password-reset/request/',
            {'email': 'sec_cust@radix.vn'},
            format='json',
        )
        self.assertEqual(res2.status_code, 429)

        # Xác nhận với mật khẩu yếu ('123456') phải bị chặn bởi validate_password
        record = cache.get('radix_pwd_reset:sec_cust@radix.vn')
        self.assertIsNotNone(record)
        res_weak = self.client.post(
            '/api/password-reset/confirm/',
            {'email': 'sec_cust@radix.vn', 'otp': record['otp'], 'new_password': '123456'},
            format='json',
        )
        self.assertEqual(res_weak.status_code, 400)

    def test_recommend_invalid_coordinates_and_anon_email_hidden(self):
        res_bad = self.client.post(
            '/api/matching/recommend/',
            {'category_code': 'electric', 'latitude': 'not-a-number', 'longitude': 108.2},
            format='json',
        )
        self.assertEqual(res_bad.status_code, 400)

        res_anon = self.client.get('/api/technicians/')
        self.assertEqual(res_anon.status_code, 200)
        self.assertTrue(len(res_anon.data) >= 1)
        self.assertEqual(res_anon.data[0]['email'], '')
