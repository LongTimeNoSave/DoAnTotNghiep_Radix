from django.core.management.base import BaseCommand
from django.utils import timezone
from matching.models import AlgorithmWeightConfig
from orders.models import OrderMessage, RepairOrder, ServiceCategory
from reputation.models import Dispute, Review
from reputation.services import recalculate_technician_reputation
from users.models import CustomerProfile, TechnicianProfile, User


class Command(BaseCommand):
    help = 'Nạp dữ liệu mẫu TP. Đà Nẵng (danh mục, trọng số, user, thợ, đơn hàng, chat, đánh giá) vào PostgreSQL/PostGIS.'

    def handle(self, *args, **options):
        self.stdout.write('Đang nạp dữ liệu mẫu RADIX Repair (TP. Đà Nẵng)...')

        categories_data = [
            {
                'code': 'electric',
                'name': 'Sửa điện dân dụng',
                'icon': 'Zap',
                'description': 'Chập cháy aptomat, thay ổ cắm, đi dây an toàn, hệ thống đèn',
                'min_price': 150000,
                'max_price': 450000,
                'unit': 'lần sửa',
                'popular_services': [
                    'Xử lý chập cháy Aptomat / Cầu dao',
                    'Thay mới ổ cắm âm tường, công tắc',
                    'Lắp đặt đèn ray, đèn chùm, quạt trần',
                    'Đi đường điện nổi bọc gen chống cháy',
                ],
                'weights': (0.35, 0.30, 0.20, 0.15),
            },
            {
                'code': 'plumbing',
                'name': 'Sửa ống nước & Bơm',
                'icon': 'Droplets',
                'description': 'Rò rỉ ống nước ngầm, thông tắc sàn, sửa phao bồn cầu, máy bơm',
                'min_price': 180000,
                'max_price': 600000,
                'unit': 'lần sửa',
                'popular_services': [
                    'Dò tìm rò rỉ nước âm tường bằng máy siêu âm',
                    'Thông nghẹt bồn rửa bát, cống thoát sàn',
                    'Sửa chữa / Thay thế máy bơm tăng áp',
                    'Thay vòi sen, vòi nước lavabo, phao bồn',
                ],
                'weights': (0.40, 0.25, 0.20, 0.15),
            },
            {
                'code': 'hvac',
                'name': 'Điện lạnh & Điều hòa',
                'icon': 'Wind',
                'description': 'Vệ sinh máy lạnh, nạp gas, sửa tủ lạnh không đông đá, rỉ nước',
                'min_price': 200000,
                'max_price': 850000,
                'unit': 'máy',
                'popular_services': [
                    'Vệ sinh bảo dưỡng điều hòa treo tường / âm trần',
                    'Nạp bổ sung gas R32 / R410A chuẩn áp suất',
                    'Sửa điều hòa chảy nước máng thoát, đóng tuyết',
                    'Sửa tủ lạnh kêu to, hỏng lốc, không làm đá',
                ],
                'weights': (0.30, 0.35, 0.20, 0.15),
            },
            {
                'code': 'appliances',
                'name': 'Thiết bị gia dụng lớn',
                'icon': 'Tv',
                'description': 'Sửa máy giặt rung lắc, bình nóng lạnh rò điện, máy lọc nước, bếp từ',
                'min_price': 160000,
                'max_price': 550000,
                'unit': 'thiết bị',
                'popular_services': [
                    'Sửa máy giặt không cấp/vắt nước, lỗi bo mạch',
                    'Súc rửa bình nóng lạnh, thay thanh magie chống giật',
                    'Thay lõi lọc nước RO định kỳ tận nơi',
                    'Sửa bếp từ đôi kêu tít tít, báo lỗi E1-E9',
                ],
                'weights': (0.30, 0.35, 0.20, 0.15),
            },
            {
                'code': 'locksmith',
                'name': 'Khóa cửa & Bản lề kính',
                'icon': 'Key',
                'description': 'Cứu hộ mở khóa khẩn cấp 24/7, thay smartlock, chỉnh bản lề xệ',
                'min_price': 120000,
                'max_price': 500000,
                'unit': 'bộ cửa',
                'popular_services': [
                    'Mở khóa cửa nhà, khóa tay gạt khi mất chìa',
                    'Lắp đặt & cài đặt khóa vân tay điện tử',
                    'Căn chỉnh bản lề thủy lực cửa kính bị xệ cánh',
                    'Sửa chữa motor & nan cửa cuốn tự động',
                ],
                'weights': (0.50, 0.20, 0.15, 0.15),
            },
            {
                'code': 'waterproofing',
                'name': 'Chống thấm dột & Nứt trần',
                'icon': 'ShieldAlert',
                'description': 'Chống thấm sàn vệ sinh, ban công, màng khò chống dột mái tôn',
                'min_price': 250000,
                'max_price': 1200000,
                'unit': 'm²',
                'popular_services': [
                    'Khảo sát hiện trạng thấm nứt miễn phí 100%',
                    'Bơm keo PU trương nở xử lý nứt trần bê tông',
                    'Quét màng chống thấm cổ ống sàn vệ sinh',
                    'Bắn vít cao su & quét keo chống dột mái tôn',
                ],
                'weights': (0.25, 0.45, 0.15, 0.15),
            },
        ]

        cat_map = {}
        for item in categories_data:
            w1, w2, w3, w4 = item['weights']
            cat, _ = ServiceCategory.objects.update_or_create(
                code=item['code'],
                defaults={
                    'name': item['name'],
                    'icon': item['icon'],
                    'description': item['description'],
                    'min_price': item['min_price'],
                    'max_price': item['max_price'],
                    'unit': item['unit'],
                    'popular_services': item['popular_services'],
                },
            )
            AlgorithmWeightConfig.objects.update_or_create(
                category=cat,
                defaults={
                    'w1_distance': w1,
                    'w2_reputation': w2,
                    'w3_acceptance': w3,
                    'w4_availability': w4,
                    'max_radius_km': 15.0,
                },
            )
            cat_map[item['code']] = cat

        def upsert_user(username, email, first_name, last_name, phone, role, avatar_url=''):
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'first_name': first_name,
                    'last_name': last_name,
                    'phone': phone,
                    'role': role,
                    'avatar_url': avatar_url,
                },
            )
            user.email = email
            user.first_name = first_name
            user.last_name = last_name
            user.phone = phone
            user.role = role
            user.avatar_url = avatar_url
            if role == 'admin':
                user.is_staff = True
                user.is_superuser = True
            if created:
                user.set_password('password123')
            user.save()
            return user

        cust_huy = upsert_user(
            'quochuy',
            'quochuy@gmail.com',
            'Phan Quốc',
            'Huy',
            '0912 345 678',
            'customer',
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        )
        cust_profile, _ = CustomerProfile.objects.update_or_create(
            user=cust_huy,
            defaults={
                'address': 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
                'latitude': 16.0544,
                'longitude': 108.2022,
            },
        )

        upsert_user(
            'admin',
            'admin@radix.vn',
            'Trần Hoàng',
            'Long (Admin)',
            '0909 999 888',
            'admin',
            'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
        )

        tech_specs = [
            {
                'username': 'vantuan_tech',
                'email': 'vantuan@gmail.com',
                'first_name': 'Nguyễn Văn',
                'last_name': 'Tuấn',
                'phone': '0988 112 233',
                'avatar': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
                'specialty': 'Kỹ sư Điện & Điện lạnh gia đình',
                'cats': ['electric', 'hvac', 'appliances'],
                'exp': 9,
                'address': '142 Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
                'lat': 16.0600,
                'lng': 108.2080,
                'areas': ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Cẩm Lệ'],
                'certs': ['Chứng chỉ Thợ Giỏi TP. Đà Nẵng 2023', 'Chứng chỉ an toàn điện bậc 4/5'],
                'avail': True,
                'status': 'approved',
                'reason': '',
                'acc': 98.0,
                'rep': 4.95,
                'reviews_count': 1240,
                'jobs': 1380,
            },
            {
                'username': 'quocthang_tech',
                'email': 'quocthang@gmail.com',
                'first_name': 'Trần Quốc',
                'last_name': 'Thắng',
                'phone': '0977 445 566',
                'avatar': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
                'specialty': 'Chuyên gia Điện Nước & Thủy lực ngầm',
                'cats': ['plumbing', 'electric'],
                'exp': 12,
                'address': '45 Ngũ Hành Sơn, Quận Ngũ Hành Sơn, TP. Đà Nẵng',
                'lat': 16.0390,
                'lng': 108.2430,
                'areas': ['Ngũ Hành Sơn', 'Sơn Trà', 'Hải Châu', 'Cẩm Lệ'],
                'certs': ['Bằng Kỹ sư Cơ điện tử', 'Thợ chuyên gia dò rỉ ngầm'],
                'avail': True,
                'status': 'approved',
                'reason': '',
                'acc': 96.0,
                'rep': 4.98,
                'reviews_count': 2150,
                'jobs': 2280,
            },
            {
                'username': 'hoangnam_tech',
                'email': 'hoangnam@gmail.com',
                'first_name': 'Lê Hoàng',
                'last_name': 'Nam',
                'phone': '0918 334 455',
                'avatar': 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
                'specialty': 'Kỹ thuật viên Thiết bị gia dụng & Inverter',
                'cats': ['appliances', 'hvac'],
                'exp': 7,
                'address': '89 Ngô Quyền, Quận Sơn Trà, TP. Đà Nẵng',
                'lat': 16.0770,
                'lng': 108.2350,
                'areas': ['Sơn Trà', 'Hải Châu', 'Ngũ Hành Sơn', 'Liên Chiểu'],
                'certs': ['Chứng nhận thợ ủy quyền Daikin/Panasonic'],
                'avail': True,
                'status': 'approved',
                'reason': '',
                'acc': 94.0,
                'rep': 4.91,
                'reviews_count': 980,
                'jobs': 1040,
            },
            {
                'username': 'minhtri_tech',
                'email': 'minhtri@gmail.com',
                'first_name': 'Võ Minh',
                'last_name': 'Trí',
                'phone': '0933 667 788',
                'avatar': 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80',
                'specialty': 'Chuyên gia Khóa số & Cửa kính thủy lực',
                'cats': ['locksmith'],
                'exp': 10,
                'address': '12 Điện Biên Phủ, Quận Thanh Khê, TP. Đà Nẵng',
                'lat': 16.0660,
                'lng': 108.1880,
                'areas': ['Thanh Khê', 'Hải Châu', 'Liên Chiểu', 'Cẩm Lệ'],
                'certs': ['Chứng chỉ mở khóa chuyên nghiệp'],
                'avail': False,
                'status': 'approved',
                'reason': '',
                'acc': 99.0,
                'rep': 4.99,
                'reviews_count': 1820,
                'jobs': 1950,
            },
            {
                'username': 'huuphuc_tech',
                'email': 'huuphuc@gmail.com',
                'first_name': 'Đặng Hữu',
                'last_name': 'Phúc',
                'phone': '0945 778 899',
                'avatar': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
                'specialty': 'Thợ Chống thấm trần & Mái dột',
                'cats': ['waterproofing'],
                'exp': 4,
                'address': '215 Tôn Đức Thắng, Quận Liên Chiểu, TP. Đà Nẵng',
                'lat': 16.0640,
                'lng': 108.1520,
                'areas': ['Liên Chiểu', 'Thanh Khê', 'Hải Châu'],
                'certs': ['Bằng trung cấp xây dựng'],
                'avail': True,
                'status': 'pending',
                'reason': '',
                'acc': 90.0,
                'rep': 4.75,
                'reviews_count': 65,
                'jobs': 70,
            },
            {
                'username': 'batoan_tech',
                'email': 'batoan@gmail.com',
                'first_name': 'Phạm Bá',
                'last_name': 'Toàn',
                'phone': '0966 889 900',
                'avatar': 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
                'specialty': 'Thợ Điện dân dụng tự do',
                'cats': ['electric'],
                'exp': 1,
                'address': '77 Cách Mạng Tháng 8, Quận Cẩm Lệ, TP. Đà Nẵng',
                'lat': 16.0200,
                'lng': 108.2100,
                'areas': ['Cẩm Lệ'],
                'certs': ['Chứng chỉ sơ cấp ngắn hạn'],
                'avail': False,
                'status': 'rejected',
                'reason': 'Thiếu bản sao công chứng bằng cấp chuyên môn và lý lịch tư pháp chưa hoàn thiện.',
                'acc': 75.0,
                'rep': 4.30,
                'reviews_count': 18,
                'jobs': 18,
            },
        ]

        tech_users = {}
        for item in tech_specs:
            u = upsert_user(
                item['username'],
                item['email'],
                item['first_name'],
                item['last_name'],
                item['phone'],
                'technician',
                item['avatar'],
            )
            tp, _ = TechnicianProfile.objects.update_or_create(
                user=u,
                defaults={
                    'specialty': item['specialty'],
                    'experience_years': item['exp'],
                    'address': item['address'],
                    'latitude': item['lat'],
                    'longitude': item['lng'],
                    'operating_areas': item['areas'],
                    'certificates': item['certs'],
                    'is_available': item['avail'],
                    'approval_status': item['status'],
                    'rejection_reason': item['reason'],
                    'acceptance_rate': item['acc'],
                    'reputation_score': item['rep'],
                    'reviews_count': item['reviews_count'],
                    'completed_jobs': item['jobs'],
                },
            )
            tp.categories.set([cat_map[c] for c in item['cats']])
            tech_users[item['username']] = u

        cust_profile.favorite_technicians.add(tech_users['vantuan_tech'].technician_profile)

        # Sample Orders
        ord1, created1 = RepairOrder.objects.get_or_create(
            order_number='RDX-9821',
            defaults={
                'customer': cust_huy,
                'technician': tech_users['vantuan_tech'],
                'category': cat_map['electric'],
                'service_title': 'Chập cầu dao tổng tầng 2 & Mất điện ổ cắm bếp',
                'description': 'Sau cơn mưa chiều nay tầng 2 bốc khói nhẹ ở aptomat, nhảy cầu dao liên tục.',
                'customer_address': 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
                'latitude': 16.0544,
                'longitude': 108.2022,
                'urgency': 'immediate',
                'scheduled_time': 'Cấp tốc (15-30 phút)',
                'final_price': 320000,
                'status': 'in_progress',
                'accepted_at': timezone.now(),
                'started_at': timezone.now(),
            },
        )
        if created1:
            OrderMessage.objects.create(
                order=ord1,
                sender=cust_huy,
                sender_name=cust_huy.full_name,
                text='Chào anh Tuấn, aptomat nhà em bị nhảy cầu dao liên tục, anh tới kiểm tra giúp em nhé!',
            )
            OrderMessage.objects.create(
                order=ord1,
                sender=tech_users['vantuan_tech'],
                sender_name=tech_users['vantuan_tech'].full_name,
                text='Chào bạn Huy! Mình đang di chuyển từ Nguyễn Văn Linh sang đây, khoảng 10 phút nữa có mặt.',
            )

        ord2, _ = RepairOrder.objects.get_or_create(
            order_number='RDX-9818',
            defaults={
                'customer': cust_huy,
                'technician': tech_users['vantuan_tech'],
                'category': cat_map['hvac'],
                'service_title': 'Vệ sinh 2 máy lạnh Daikin Inverter & Nạp thêm gas',
                'description': 'Điều hòa phòng ngủ bật 20 độ vẫn không mát, quạt kêu rè rè.',
                'customer_address': 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
                'latitude': 16.0544,
                'longitude': 108.2022,
                'urgency': 'scheduled',
                'scheduled_time': 'Hôm nay, 19:30',
                'final_price': 500000,
                'status': 'completed',
                'accepted_at': timezone.now(),
                'started_at': timezone.now(),
                'completed_at': timezone.now(),
            },
        )

        ord3, _ = RepairOrder.objects.get_or_create(
            order_number='RDX-9780',
            defaults={
                'customer': cust_huy,
                'technician': tech_users['quocthang_tech'],
                'category': cat_map['plumbing'],
                'service_title': 'Thông tắc bồn rửa chén & Dò rỉ van nước cấp',
                'description': 'Nước xả trào ngược lên bồn rửa chén, nước rỉ nhỏ giọt dưới đáy tủ bếp.',
                'customer_address': 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
                'latitude': 16.0544,
                'longitude': 108.2022,
                'urgency': 'immediate',
                'scheduled_time': '15-20 phút',
                'final_price': 280000,
                'status': 'finished',
                'accepted_at': timezone.now(),
                'started_at': timezone.now(),
                'completed_at': timezone.now(),
            },
        )
        if not ord3.warranty_code:
            ord3.activate_warranty()
            ord3.save(update_fields=['warranty_code', 'warranty_expires_at'])

        Review.objects.get_or_create(
            order=ord3,
            defaults={
                'customer': cust_huy,
                'technician': tech_users['quocthang_tech'].technician_profile,
                'rating': 5,
                'comment': 'Thợ Thắng có mặt rất đúng giờ, làm việc sạch sẽ và thay phụ tùng chính hãng.',
                'is_visible': True,
            },
        )

        Dispute.objects.get_or_create(
            dispute_code='DSP-001',
            defaults={
                'order': ord3,
                'customer': cust_huy,
                'technician': tech_users['quocthang_tech'],
                'issue_type': 'Phản ánh thời gian bảo hành',
                'description': 'Khách hàng thắc mắc về van nước vừa thay có được cấp phiếu bảo hành điện tử 30 ngày không.',
                'status': 'resolved',
                'resolution_note': 'Admin đã kiểm tra mã bảo hành điện tử RD-BH-RDX-9780 tự động kích hoạt 30 ngày.',
                'resolved_at': timezone.now(),
            },
        )

        recalculate_technician_reputation(tech_users['quocthang_tech'].technician_profile)
        self.stdout.write(self.style.SUCCESS('Nạp dữ liệu mẫu RADIX Repair (TP. Đà Nẵng) thành công!'))
