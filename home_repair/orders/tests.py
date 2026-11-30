from rest_framework import status
from rest_framework.test import APITestCase
from orders.models import ServiceCategory
from users.models import User, TechnicianProfile


class OrderLifecycleApiTests(APITestCase):
    def setUp(self):
        self.cat = ServiceCategory.objects.create(
            code='electric', name='Sửa điện dân dụng', min_price=150000, max_price=450000
        )
        self.customer = User.objects.create_user(
            username='cust_api', email='cust_api@radix.vn', password='Password123!', role='customer', first_name='Huy', last_name='Phan'
        )
        self.tech_user = User.objects.create_user(
            username='tech_api', email='tech_api@radix.vn', password='Password123!', role='technician', first_name='Tuấn', last_name='Nguyễn'
        )
        self.tech_profile = TechnicianProfile.objects.create(
            user=self.tech_user,
            approval_status='approved',
            is_available=True,
            latitude=16.0600,
            longitude=108.2080,
        )
        self.tech_profile.categories.add(self.cat)

    def test_full_5_step_order_chat_and_favorites(self):
        # 1. Khách hàng đăng đơn + lưu thợ yêu thích
        self.client.force_authenticate(user=self.customer)

        fav_res = self.client.post(f'/api/favorites/{self.tech_user.id}/toggle/')
        self.assertEqual(fav_res.status_code, status.HTTP_200_OK)
        self.assertTrue(fav_res.data['is_favorited'])

        create_res = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Hỏng aptomat tầng 1',
                'description': 'Nhảy cầu dao liên tục',
                'customer_address': 'Hải Châu, Đà Nẵng',
                'urgency': 'immediate',
            },
            format='json',
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        order_id = create_res.data['id']
        self.assertEqual(create_res.data['status'], 'pending')

        # 2. Thợ nhận đơn -> bắt đầu -> hoàn thành
        self.client.force_authenticate(user=self.tech_user)
        accept_res = self.client.post(f'/api/orders/{order_id}/accept/')
        self.assertEqual(accept_res.status_code, status.HTTP_200_OK)
        self.assertEqual(accept_res.data['status'], 'accepted')

        # Gửi tin nhắn chat trực tiếp
        msg_res = self.client.post(
            f'/api/orders/{order_id}/messages/', {'text': 'Mình đang qua ngay nhé!'}, format='json'
        )
        self.assertEqual(msg_res.status_code, status.HTTP_201_CREATED)

        start_res = self.client.post(f'/api/orders/{order_id}/start/')
        self.assertEqual(start_res.data['status'], 'in_progress')

        complete_res = self.client.post(
            f'/api/orders/{order_id}/complete/', {'final_price': 280000}, format='json'
        )
        self.assertEqual(complete_res.data['status'], 'completed')
        self.assertEqual(complete_res.data['final_price'], 280000)

        # 3. Khách hàng nghiệm thu -> kích hoạt bảo hành 30 ngày & đánh giá
        self.client.force_authenticate(user=self.customer)
        confirm_res = self.client.post(f'/api/orders/{order_id}/confirm/')
        self.assertEqual(confirm_res.status_code, status.HTTP_200_OK)
        self.assertEqual(confirm_res.data['status'], 'finished')
        self.assertTrue(confirm_res.data['warranty_code'].startswith('RD-BH-'))

        review_res = self.client.post(
            '/api/reviews/',
            {'order': order_id, 'rating': 5, 'comment': 'Rất chuyên nghiệp!'},
            format='json',
        )
        self.assertEqual(review_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(review_res.data['reputation_score'], 5.0)

    def test_customer_cancel_order_requires_reason(self):
        self.client.force_authenticate(user=self.customer)
        create_res = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'technician_id': str(self.tech_user.id),
                'service_title': 'Sửa ổ cắm điện phòng ngủ',
                'description': 'Ổ cắm bị lỏng tia lửa',
                'customer_address': 'Thanh Khê, Đà Nẵng',
                'urgency': 'immediate',
            },
            format='json',
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        order_id = create_res.data['id']
        self.assertEqual(create_res.data['status'], 'accepted')

        # Hủy không nêu lý do -> phải bị từ chối 400
        missing_reason_res = self.client.post(
            f'/api/orders/{order_id}/cancel/', {'cancel_reason': '   '}, format='json'
        )
        self.assertEqual(missing_reason_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Hủy có nêu lý do rõ ràng -> thành công 200
        ok_res = self.client.post(
            f'/api/orders/{order_id}/cancel/',
            {'cancel_reason': 'Gia đình đã tự bật lại aptomat phụ nên không cần thợ nữa.'},
            format='json',
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertEqual(ok_res.data['status'], 'cancelled')
        self.assertEqual(
            ok_res.data['cancel_reason'],
            'Gia đình đã tự bật lại aptomat phụ nên không cần thợ nữa.',
        )
