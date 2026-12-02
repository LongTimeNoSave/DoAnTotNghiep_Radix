from rest_framework.test import APITestCase
from orders.models import ServiceCategory
from .models import User, TechnicianProfile


class WorkerRegistrationAndAdminApprovalTest(APITestCase):
    def setUp(self):
        self.cat_electric = ServiceCategory.objects.create(
            code='electric',
            name='Sửa điện dân dụng',
            min_price=150000,
            max_price=450000,
            unit='lần sửa',
        )
        self.admin = User.objects.create_user(
            username='admin_test',
            email='admin_test@radix.vn',
            password='Password123!',
            role='admin',
            first_name='Quản trị',
            last_name='Viên',
        )

    def test_register_worker_appears_in_admin_list_and_can_be_approved(self):
        # 1. Thợ mới đăng ký tài khoản
        reg_res = self.client.post(
            '/api/register/',
            {
                'username': 'thodien_moi',
                'email': 'thodien_moi@gmail.com',
                'password': 'Password123!',
                'password2': 'Password123!',
                'first_name': 'Lê Văn',
                'last_name': 'Hải',
                'phone': '0905888999',
                'role': 'technician',
                'address': 'Quận Sơn Trà, TP. Đà Nẵng',
            },
            format='json',
        )
        self.assertEqual(reg_res.status_code, 201)
        tech_user_id = reg_res.data['user']['id']
        worker_token = reg_res.data['tokens']['access']

        # Kiểm tra TechnicianProfile khởi tạo ở trạng thái pending + tọa độ Đà Nẵng
        profile = TechnicianProfile.objects.get(user_id=tech_user_id)
        self.assertEqual(profile.approval_status, 'pending')
        self.assertIsNotNone(profile.location)

        # Thợ lấy hồ sơ cá nhân của chính mình (/api/worker/profile/)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {worker_token}')
        me_res = self.client.get('/api/worker/profile/')
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.data['approval_status'], 'pending')

        # 2. Admin đăng nhập và lấy danh sách duyệt thợ (/api/admin/technicians/)
        self.client.force_authenticate(user=self.admin)
        admin_list_res = self.client.get('/api/admin/technicians/')
        self.assertEqual(admin_list_res.status_code, 200)
        ids_in_admin = [item['id'] for item in admin_list_res.data]
        self.assertIn(tech_user_id, ids_in_admin)

        # 3. Admin phê duyệt hồ sơ thợ mới (kèm dấu đối chiếu giấy tờ tại trạm)
        approve_res = self.client.post(
            f'/api/admin/technicians/{tech_user_id}/approve/',
            {
                'certificates': [
                    {
                        'id': 'cred-1',
                        'docType': 'identity',
                        'title': 'CCCD gắn chip 2 mặt',
                        'docNumber': '048095001122',
                        'verified': True,
                    },
                    {
                        'id': 'cred-2',
                        'docType': 'judicial',
                        'title': 'Phiếu Lý lịch tư pháp số 1',
                        'docNumber': 'LLTP-DN-01',
                        'verified': True,
                    },
                    {
                        'id': 'cred-3',
                        'docType': 'safety_card',
                        'title': 'Thẻ An toàn điện Nhóm 3',
                        'docNumber': 'ATD-KV3-01',
                        'expiryDate': '2028-05-01',
                        'verified': True,
                    },
                ]
            },
            format='json',
        )
        self.assertEqual(approve_res.status_code, 200)
        self.assertEqual(approve_res.data['approval_status'], 'approved')

        # 4. Thợ đã duyệt xuất hiện ngay trên danh sách công khai & thuật toán Matching PostGIS
        self.client.credentials()
        pub_res = self.client.get('/api/technicians/')
        self.assertIn(tech_user_id, [item['id'] for item in pub_res.data])

        match_res = self.client.post(
            '/api/matching/recommend/',
            {
                'category_code': 'electric',
                'latitude': 16.0544,
                'longitude': 108.2022,
            },
            format='json',
        )
        self.assertEqual(match_res.status_code, 200)
        self.assertIn(tech_user_id, [item['id'] for item in match_res.data['results']])

    def test_profile_update_persists_full_name_dataurl_avatar_and_address(self):
        cust = User.objects.create_user(
            username='khach_dn',
            email='khach_dn@gmail.com',
            password='Password123!',
            role='customer',
            first_name='Phan',
            last_name='Huy',
        )
        self.client.force_authenticate(user=cust)
        sample_data_url = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/'

        patch_res = self.client.patch(
            '/api/profile/',
            {
                'first_name': 'Phan Quốc',
                'last_name': 'Bảo',
                'phone': '0905123789',
                'address': 'Đường Bạch Đằng, Quận Hải Châu, TP. Đà Nẵng',
                'latitude': 16.0612,
                'longitude': 108.2234,
                'avatar_url': sample_data_url,
            },
            format='json',
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.data['full_name'], 'Phan Quốc Bảo')
        self.assertEqual(patch_res.data['avatar_url'], sample_data_url)
        self.assertEqual(
            patch_res.data['customer_profile']['address'],
            'Đường Bạch Đằng, Quận Hải Châu, TP. Đà Nẵng',
        )
