import time
from django.core.exceptions import ValidationError
from django.test import TestCase
from rest_framework.test import APIClient
from orders.models import OrderMessage, RepairOrder, ServiceCategory
from users.models import User, TechnicianProfile
from .models import AlgorithmWeightConfig
from .services import recommend_technicians


class MatchingAlgorithmTests(TestCase):
    def setUp(self):
        self.cat_electric = ServiceCategory.objects.create(
            code='electric', name='Sửa điện dân dụng', min_price=150000, max_price=450000
        )
        self.cat_plumbing = ServiceCategory.objects.create(
            code='plumbing', name='Sửa ống nước', min_price=180000, max_price=600000
        )

        # Tech 1: Gần trung tâm Hải Châu (0.8 km), uy tín cao, đang rảnh
        u1 = User.objects.create_user(
            username='tech_near', email='near@radix.vn', password='Pass1234!', role='technician', first_name='Nguyễn', last_name='Tuấn'
        )
        self.tech_near = TechnicianProfile.objects.create(
            user=u1,
            specialty='Kỹ sư Điện',
            latitude=16.0600,
            longitude=108.2080,
            is_available=True,
            approval_status='approved',
            acceptance_rate=98.0,
            reputation_score=4.95,
        )
        self.tech_near.categories.add(self.cat_electric)

        # Tech 2: Xa hơn (~7 km ở Liên Chiểu), đang bận
        u2 = User.objects.create_user(
            username='tech_far', email='far@radix.vn', password='Pass1234!', role='technician', first_name='Lê', last_name='Nam'
        )
        self.tech_far = TechnicianProfile.objects.create(
            user=u2,
            specialty='Thợ Điện',
            latitude=16.0900,
            longitude=108.1500,
            is_available=False,
            approval_status='approved',
            acceptance_rate=85.0,
            reputation_score=4.5,
        )
        self.tech_far.categories.add(self.cat_electric)

        # Tech 3: Chưa duyệt (pending) -> phải bị lọc cứng loại bỏ
        u3 = User.objects.create_user(
            username='tech_pending', email='pending@radix.vn', password='Pass1234!', role='technician'
        )
        self.tech_pending = TechnicianProfile.objects.create(
            user=u3,
            latitude=16.0550,
            longitude=108.2030,
            approval_status='pending',
        )
        self.tech_pending.categories.add(self.cat_electric)

        # Tech 4: Ngoài bán kính 15km (ở TP.HCM) -> phải bị lọc cứng PostGIS loại bỏ
        u4 = User.objects.create_user(
            username='tech_out_radius', email='out@radix.vn', password='Pass1234!', role='technician'
        )
        self.tech_out = TechnicianProfile.objects.create(
            user=u4,
            latitude=10.7769,
            longitude=106.7009,
            approval_status='approved',
        )
        self.tech_out.categories.add(self.cat_electric)

    def test_weight_constraint_validation(self):
        cfg = AlgorithmWeightConfig(
            category=self.cat_electric,
            w1_distance=0.5,
            w2_reputation=0.3,
            w3_acceptance=0.2,
            w4_availability=0.2,  # Tổng = 1.2 -> lỗi
        )
        with self.assertRaises(ValidationError):
            cfg.full_clean()

        cfg_neg = AlgorithmWeightConfig(
            category=self.cat_plumbing,
            w1_distance=-0.1,
            w2_reputation=0.5,
            w3_acceptance=0.3,
            w4_availability=0.3,
        )
        with self.assertRaises(ValidationError):
            cfg_neg.full_clean()

    def test_recommend_technicians_filters_and_ranks_under_3_seconds(self):
        start = time.perf_counter()
        ranked, _ = recommend_technicians('electric', customer_lat=16.0544, customer_lng=108.2022)
        elapsed = time.perf_counter() - start

        self.assertLess(elapsed, 3.0)
        returned_ids = [item['technician'].user_id for item in ranked]

        # Chỉ có tech_near và tech_far (tech_pending và tech_out bị lọc cứng)
        self.assertEqual(len(returned_ids), 2)
        self.assertEqual(returned_ids[0], self.tech_near.user_id)
        self.assertGreater(ranked[0]['matching_score'], ranked[1]['matching_score'])

    def test_auto_dispatch_assigns_best_available_worker(self):
        customer = User.objects.create_user(
            username='cust_grab',
            email='grab@radix.vn',
            password='Pass1234!',
            role='customer',
            first_name='Phan',
            last_name='Huy',
        )
        client = APIClient()
        client.force_authenticate(user=customer)

        res = client.post(
            '/api/matching/auto-dispatch/',
            {
                'category_code': 'electric',
                'latitude': 16.0544,
                'longitude': 108.2022,
                'customer_address': 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
                'description': 'Mất điện ổ cắm phòng khách cần thợ tới ngay',
                'urgency': 'immediate',
            },
            format='json',
        )

        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertEqual(data['order']['status'], 'accepted')
        self.assertEqual(str(data['order']['technician']), str(self.tech_near.user_id))
        self.assertEqual(str(data['matched_technician']['id']), str(self.tech_near.user_id))
        self.assertGreaterEqual(data['matched_technician']['eta_minutes'], 8)
        self.assertTrue(RepairOrder.objects.filter(id=data['order']['id'], status='accepted').exists())
        self.assertTrue(OrderMessage.objects.filter(order_id=data['order']['id'], is_system=True).exists())

    def test_expired_electrical_safety_card_excludes_technician(self):
        u_exp = User.objects.create_user(
            username='tech_expired_card',
            email='exp@radix.vn',
            password='Pass1234!',
            role='technician',
            first_name='Phạm',
            last_name='Toàn',
        )
        tech_exp = TechnicianProfile.objects.create(
            user=u_exp,
            specialty='Thợ Điện',
            latitude=16.0550,
            longitude=108.2025,
            is_available=True,
            approval_status='approved',
            certificates=[
                {
                    'docType': 'safety_card',
                    'title': 'Thẻ An toàn điện Nhóm 3',
                    'expiryDate': '2024-01-01',
                    'verified': True,
                }
            ],
        )
        tech_exp.categories.add(self.cat_electric)

        ranked, _ = recommend_technicians('electric', customer_lat=16.0544, customer_lng=108.2022)
        returned_ids = [item['technician'].user_id for item in ranked]
        self.assertNotIn(tech_exp.user_id, returned_ids)

    def test_bayesian_smoothing_ranks_veteran_above_zero_review_rookie(self):
        # Thợ mới 0 đánh giá (mặc định reputation_score = 5.0) cùng tọa độ với thợ kỳ cựu 4.95 sao (1200 đánh giá)
        u_rookie = User.objects.create_user(
            username='tech_rookie',
            email='rookie@radix.vn',
            password='Pass1234!',
            role='technician',
        )
        tech_rookie = TechnicianProfile.objects.create(
            user=u_rookie,
            latitude=16.0600,
            longitude=108.2080,
            is_available=True,
            approval_status='approved',
            acceptance_rate=98.0,
            reputation_score=5.0,
            reviews_count=0,
        )
        tech_rookie.categories.add(self.cat_electric)

        self.tech_near.reviews_count = 1200
        self.tech_near.save(update_fields=['reviews_count'])

        ranked, _ = recommend_technicians('electric', customer_lat=16.0544, customer_lng=108.2022)
        scores_by_id = {item['technician'].user_id: item['matching_score'] for item in ranked}
        self.assertGreater(scores_by_id[self.tech_near.user_id], scores_by_id[tech_rookie.user_id])
