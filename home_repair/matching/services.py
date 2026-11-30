from datetime import date
import math
from django.contrib.gis.db.models.functions import Distance
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import D
from orders.models import RepairOrder, ServiceCategory
from users.models import TechnicianProfile
from .models import AlgorithmWeightConfig


def _compute_credential_bonus(certificates, category_code):
    """
    Tính hệ số cộng điểm năng lực chuyên môn (tối đa +15% vào điểm S2)
    và kiểm tra Thẻ An toàn điện Nhóm 3 (Nghị định 44/2016/NĐ-CP) có bị quá hạn 24 tháng không.
    """
    if not isinstance(certificates, list) or not certificates:
        return 0.0, False

    today_iso = date.today().isoformat()
    has_expired_safety = False
    valid_cert_count = 0

    for item in certificates:
        if isinstance(item, dict):
            exp = (item.get('expiryDate') or '').strip()
            if item.get('docType') == 'safety_card' and exp and exp < today_iso:
                has_expired_safety = True
            elif item.get('verified', True):
                valid_cert_count += 1
        elif isinstance(item, str) and item.strip():
            valid_cert_count += 1

    if has_expired_safety and category_code in ('electric', 'hvac', 'waterproofing'):
        return 0.0, True

    bonus = min(0.15, valid_cert_count * 0.05)
    return bonus, False


def haversine_km(lat1, lng1, lat2, lng2):
    """Tính khoảng cách đường chim bay (km) bằng công thức Haversine."""
    r = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def get_weights_for_category(category_code):
    try:
        cat = ServiceCategory.objects.get(code=category_code)
        cfg = getattr(cat, 'weight_config', None)
        if cfg:
            return {
                'w1': cfg.w1_distance,
                'w2': cfg.w2_reputation,
                'w3': cfg.w3_acceptance,
                'w4': cfg.w4_availability,
                'max_radius_km': cfg.max_radius_km,
            }
    except ServiceCategory.DoesNotExist:
        pass
    return {'w1': 0.35, 'w2': 0.30, 'w3': 0.20, 'w4': 0.15, 'max_radius_km': 15.0}


def recommend_technicians(category_code, customer_lat=16.0544, customer_lng=108.2022, max_radius_km=None):
    """
    Thuật toán ghép cặp 2 bước:
    1. Lọc cứng PostGIS: Đúng chuyên môn, đã duyệt, đang hoạt động, trong bán kính R_max.
    2. Chấm điểm MCDM dựa trên 4 trọng số w1..w4 và sắp xếp giảm dần.
    """
    weights = get_weights_for_category(category_code)
    r_max = max_radius_km if max_radius_km is not None else weights['max_radius_km']

    qs = (
        TechnicianProfile.objects.select_related('user')
        .prefetch_related('categories')
        .filter(
            approval_status='approved',
            user__is_active=True,
            categories__code=category_code,
        )
        .distinct()
    )

    customer_point = Point(float(customer_lng), float(customer_lat), srid=4326)
    has_spatial = qs.filter(location__isnull=False).exists()
    if has_spatial:
        qs = qs.filter(location__distance_lte=(customer_point, D(km=r_max))).annotate(
            geo_distance=Distance('location', customer_point)
        )

    busy_user_ids = set(
        RepairOrder.objects.filter(
            status='in_progress', technician__isnull=False
        ).values_list('technician_id', flat=True)
    )

    ranked = []
    for tech in qs:
        if hasattr(tech, 'geo_distance') and tech.geo_distance is not None:
            dist_km = round(tech.geo_distance.km, 2)
        elif tech.latitude is not None and tech.longitude is not None:
            dist_km = round(
                haversine_km(customer_lat, customer_lng, tech.latitude, tech.longitude), 2
            )
        else:
            dist_km = 2.0

        if dist_km > r_max:
            continue

        cred_bonus, blocked_expired_safety = _compute_credential_bonus(
            tech.certificates, category_code
        )
        if blocked_expired_safety:
            continue

        s_dist = max(0.0, 1.0 - (dist_km / max(r_max, 0.1)))

        # Làm trơn Bayes (Bayesian Rating Smoothing: C=10 lượt chuẩn, m=4.5 sao trung bình sàn)
        c_prior = 10.0
        m_prior = 4.5
        n_reviews = float(tech.reviews_count or 0)
        bayesian_rating = (c_prior * m_prior + n_reviews * float(tech.reputation_score)) / (
            c_prior + n_reviews
        )
        base_rep = min(1.0, max(0.0, bayesian_rating / 5.0))
        s_rep = min(1.0, base_rep * (1.0 + cred_bonus))

        s_acc = min(1.0, max(0.0, tech.acceptance_rate / 100.0))
        is_truly_free = tech.is_available and (tech.user_id not in busy_user_ids)
        s_avail = 1.0 if is_truly_free else 0.0

        raw_score = (
            weights['w1'] * s_dist
            + weights['w2'] * s_rep
            + weights['w3'] * s_acc
            + weights['w4'] * s_avail
        )
        matching_score = round(raw_score * 100, 1)

        ranked.append(
            {
                'technician': tech,
                'distance_km': dist_km,
                'matching_score': matching_score,
                'score_breakdown': {
                    'distance': round(s_dist * 100, 1),
                    'reputation': round(s_rep * 100, 1),
                    'acceptance': round(s_acc * 100, 1),
                    'availability': round(s_avail * 100, 1),
                },
            }
        )

    ranked.sort(key=lambda item: item['matching_score'], reverse=True)
    return ranked, weights
