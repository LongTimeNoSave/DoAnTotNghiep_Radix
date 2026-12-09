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
                'payment_method': 'bank_transfer',
            },
            format='json',
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        order_id = create_res.data['id']
        self.assertEqual(create_res.data['status'], 'pending')
        self.assertEqual(create_res.data['payment_method'], 'bank_transfer')
        self.assertEqual(create_res.data['payment_status'], 'unpaid')

        # 2. Thợ nhận đơn -> bắt đầu -> hoàn thành
        self.client.force_authenticate(user=self.tech_user)
        accept_res = self.client.post(f'/api/orders/{order_id}/accept/')
        self.assertEqual(accept_res.status_code, status.HTTP_200_OK)
        self.assertEqual(accept_res.data['status'], 'accepted')

        # Gửi tin nhắn chat trực tiếp (văn bản + ảnh hiện trường)
        msg_res = self.client.post(
            f'/api/orders/{order_id}/messages/', {'text': 'Mình đang qua ngay nhé!'}, format='json'
        )
        self.assertEqual(msg_res.status_code, status.HTTP_201_CREATED)

        sample_img = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q=='
        img_msg_res = self.client.post(
            f'/api/orders/{order_id}/messages/',
            {'text': '', 'image_url': sample_img},
            format='json',
        )
        self.assertEqual(img_msg_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(img_msg_res.data['image_url'], sample_img)

        list_msgs = self.client.get(f'/api/orders/{order_id}/messages/')
        self.assertEqual(list_msgs.status_code, status.HTTP_200_OK)
        self.assertTrue(any(m.get('image_url') == sample_img for m in list_msgs.data))

        start_res = self.client.post(f'/api/orders/{order_id}/start/')
        self.assertEqual(start_res.data['status'], 'in_progress')

        complete_res = self.client.post(
            f'/api/orders/{order_id}/complete/', {'final_price': 280000}, format='json'
        )
        self.assertEqual(complete_res.data['status'], 'completed')
        self.assertEqual(complete_res.data['final_price'], 280000)

        # 3. Khách hàng nghiệm thu -> thanh toán VietQR, kích hoạt bảo hành 30 ngày & đánh giá
        self.client.force_authenticate(user=self.customer)
        confirm_res = self.client.post(
            f'/api/orders/{order_id}/confirm/',
            {'payment_method': 'bank_transfer', 'payment_reference': 'FT263389012'},
            format='json',
        )
        self.assertEqual(confirm_res.status_code, status.HTTP_200_OK)
        self.assertEqual(confirm_res.data['status'], 'finished')
        self.assertEqual(confirm_res.data['payment_method'], 'bank_transfer')
        self.assertEqual(confirm_res.data['payment_status'], 'paid')
        self.assertEqual(confirm_res.data['payment_reference'], 'FT263389012')
        self.assertIsNotNone(confirm_res.data['paid_at'])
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

    def test_technician_single_active_job_lock_and_unlock_on_complete(self):
        customer2 = User.objects.create_user(
            username='cust_api_2', email='cust_api_2@radix.vn', password='Password123!', role='customer', first_name='An', last_name='Trần'
        )
        # 2 khách khác nhau tạo 2 đơn pending liên tiếp
        self.client.force_authenticate(user=self.customer)
        ord1 = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Sửa cầu dao tầng 1',
                'description': 'Nhảy aptomat',
                'customer_address': 'Hải Châu, Đà Nẵng',
                'urgency': 'immediate',
            },
            format='json',
        ).data['id']
        self.client.force_authenticate(user=customer2)
        ord2 = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Thay bóng đèn phòng khách',
                'description': 'Đèn chớp nháy',
                'customer_address': 'Thanh Khê, Đà Nẵng',
                'urgency': 'immediate',
            },
            format='json',
        ).data['id']

        # Thợ nhận đơn 1 -> thành công và khóa trạng thái rảnh
        self.client.force_authenticate(user=self.tech_user)
        acc1 = self.client.post(f'/api/orders/{ord1}/accept/')
        self.assertEqual(acc1.status_code, status.HTTP_200_OK)
        self.tech_profile.refresh_from_db()
        self.assertFalse(self.tech_profile.is_available)

        # Thợ cố nhận thêm đơn 2 khi chưa hoàn thành đơn 1 -> phải bị chặn 400
        acc2_blocked = self.client.post(f'/api/orders/{ord2}/accept/')
        self.assertEqual(acc2_blocked.status_code, status.HTTP_400_BAD_REQUEST)

        # Thợ báo hoàn thành đơn 1 -> tự động mở khóa rảnh và nhận được đơn 2
        comp1 = self.client.post(
            f'/api/orders/{ord1}/complete/', {'final_price': 200000}, format='json'
        )
        self.assertEqual(comp1.status_code, status.HTTP_200_OK)
        self.tech_profile.refresh_from_db()
        self.assertTrue(self.tech_profile.is_available)

        acc2_ok = self.client.post(f'/api/orders/{ord2}/accept/')
        self.assertEqual(acc2_ok.status_code, status.HTTP_200_OK)

        # Thợ vẫn nhận được đơn HẸN GIỜ khác khung giờ (Ngày mai, 09:00) trong khi đang có đơn cấp tốc
        self.client.force_authenticate(user=self.customer)
        sched_ok_id = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Bảo trì tủ điện sáng mai',
                'description': 'Hẹn giờ sáng mai',
                'customer_address': 'Sơn Trà, Đà Nẵng',
                'urgency': 'scheduled',
                'scheduled_time': 'Ngày mai, 09:00',
            },
            format='json',
        ).data['id']
        sched_conflict_id = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Kiểm tra ổ cắm 10h sáng mai (trùng đệm 2h)',
                'description': 'Hẹn giờ 10h sáng mai',
                'customer_address': 'Hải Châu, Đà Nẵng',
                'urgency': 'scheduled',
                'scheduled_time': 'Ngày mai, 10:00',
            },
            format='json',
        ).data['id']

        self.client.force_authenticate(user=self.tech_user)
        res_sched_ok = self.client.post(f'/api/orders/{sched_ok_id}/accept/')
        self.assertEqual(res_sched_ok.status_code, status.HTTP_200_OK)

        # Đơn hẹn giờ cách chưa đủ 2 tiếng (09:00 vs 10:00) -> phải bị chặn 400
        res_sched_conflict = self.client.post(f'/api/orders/{sched_conflict_id}/accept/')
        self.assertEqual(res_sched_conflict.status_code, status.HTTP_400_BAD_REQUEST)

    def test_customer_max_one_active_immediate_order_per_category(self):
        plumbing_cat = ServiceCategory.objects.create(
            code='plumbing', name='Sửa ống nước', min_price=150000, max_price=400000
        )
        self.client.force_authenticate(user=self.customer)

        # 1. Tạo đơn cấp tốc Sửa điện -> OK (201)
        first_res = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Sửa điện phòng khách',
                'description': 'Mất điện ổ cắm',
                'customer_address': 'Hải Châu, Đà Nẵng',
                'urgency': 'immediate',
            },
            format='json',
        )
        self.assertEqual(first_res.status_code, status.HTTP_201_CREATED)

        # 2. Đặt tiếp đơn cấp tốc CÙNG hạng mục Sửa điện -> Chặn 400
        dup_res = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Sửa điện phòng ngủ',
                'description': 'Đèn nhấp nháy',
                'customer_address': 'Hải Châu, Đà Nẵng',
                'urgency': 'immediate',
            },
            format='json',
        )
        self.assertEqual(dup_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(dup_res.data.get('existing_order_number'), first_res.data['order_number'])

        # 3. Đặt đơn cấp tốc KHÁC hạng mục (Sửa ống nước) -> Cho phép (201)
        other_cat_res = self.client.post(
            '/api/orders/',
            {
                'category_code': plumbing_cat.code,
                'service_title': 'Sửa vòi nước bồn rửa',
                'description': 'Rỉ nước nhẹ',
                'customer_address': 'Hải Châu, Đà Nẵng',
                'urgency': 'immediate',
            },
            format='json',
        )
        self.assertEqual(other_cat_res.status_code, status.HTTP_201_CREATED)

        # 4. Đặt đơn HẸN GIỜ cùng hạng mục Sửa điện -> Cho phép (201)
        sched_res = self.client.post(
            '/api/orders/',
            {
                'category_code': 'electric',
                'service_title': 'Kiểm tra tủ điện sáng mai',
                'description': 'Bảo trì định kỳ',
                'customer_address': 'Hải Châu, Đà Nẵng',
                'urgency': 'scheduled',
                'scheduled_time': 'Ngày mai, 09:00',
            },
            format='json',
        )
        self.assertEqual(sched_res.status_code, status.HTTP_201_CREATED)
