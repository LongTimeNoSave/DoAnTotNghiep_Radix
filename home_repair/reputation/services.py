import math
from django.utils import timezone


def recalculate_technician_reputation(technician_profile, half_life_days=90.0, now=None):
    """
    Tính lại điểm uy tín của thợ bằng mô hình suy giảm theo thời gian (Exponential Time Decay):
    w_i = exp(-ln(2) * age_days / half_life_days)
    Đánh giá gần đây có trọng số cao hơn đánh giá cũ. Chỉ tính các đánh giá hợp lệ (is_visible=True).
    """
    ref_now = now or timezone.now()
    visible_reviews = technician_profile.reviews_received.filter(is_visible=True)
    count = visible_reviews.count()

    if count == 0:
        technician_profile.reputation_score = 5.0
        technician_profile.reviews_count = 0
        technician_profile.save(update_fields=['reputation_score', 'reviews_count'])
        return technician_profile.reputation_score

    decay_lambda = math.log(2.0) / max(half_life_days, 1.0)
    weighted_sum = 0.0
    total_weight = 0.0

    for rev in visible_reviews:
        age_seconds = max(0.0, (ref_now - rev.created_at).total_seconds())
        age_days = age_seconds / 86400.0
        weight = math.exp(-decay_lambda * age_days)
        weighted_sum += weight * float(rev.rating)
        total_weight += weight

    score = round(weighted_sum / total_weight, 2) if total_weight > 0 else 5.0
    technician_profile.reputation_score = score
    technician_profile.reviews_count = count
    technician_profile.save(update_fields=['reputation_score', 'reviews_count'])
    return score
