from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from orders.models import RepairOrder, ServiceCategory
from users.models import User, TechnicianProfile
from .models import Review
from .services import recalculate_technician_reputation


class ReputationTimeDecayTests(TestCase):
    def setUp(self):
        self.cat = ServiceCategory.objects.create(
            code='hvac', name='Điều hòa', min_price=200000, max_price=800000
        )
        self.cust = User.objects.create_user(
            username='cust1', email='cust1@radix.vn', password='Pass1234!', role='customer'
        )
        self.tech_user = User.objects.create_user(
            username='tech1', email='tech1@radix.vn', password='Pass1234!', role='technician'
        )
        self.tech = TechnicianProfile.objects.create(
            user=self.tech_user, approval_status='approved'
        )

    def test_time_decay_weights_recent_reviews_higher(self):
        now = timezone.now()

        # Đơn cũ 180 ngày trước bị đánh giá 1 sao (trọng số ~ 0.25 với half_life=90)
        o_old = RepairOrder.objects.create(
            customer=self.cust,
            technician=self.tech_user,
            category=self.cat,
            service_title='Sửa cũ',
            description='Test',
            customer_address='Hải Châu, Đà Nẵng',
            status='finished',
        )
        r_old = Review.objects.create(
            order=o_old, customer=self.cust, technician=self.tech, rating=1, comment='Cũ'
        )
        Review.objects.filter(id=r_old.id).update(created_at=now - timedelta(days=180))

        # Đơn mới hôm nay được đánh giá 5 sao (trọng số = 1.0)
        o_new = RepairOrder.objects.create(
            customer=self.cust,
            technician=self.tech_user,
            category=self.cat,
            service_title='Sửa mới',
            description='Test',
            customer_address='Hải Châu, Đà Nẵng',
            status='finished',
        )
        Review.objects.create(
            order=o_new, customer=self.cust, technician=self.tech, rating=5, comment='Tốt'
        )

        score = recalculate_technician_reputation(self.tech, half_life_days=90.0, now=now)
        # Trung bình thường là (1 + 5)/2 = 3.0; với time decay phải > 4.0
        self.assertGreater(score, 4.0)
        self.assertEqual(self.tech.reviews_count, 2)

        # Khi Admin ẩn đánh giá 1 sao vi phạm -> điểm uy tín phải lên 5.0
        r_old.is_visible = False
        r_old.save()
        new_score = recalculate_technician_reputation(self.tech, half_life_days=90.0, now=now)
        self.assertEqual(new_score, 5.0)
        self.assertEqual(self.tech.reviews_count, 1)
