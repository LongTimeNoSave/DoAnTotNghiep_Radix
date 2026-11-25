// Thuật toán Matching và các dịch vụ Mock API bất đồng bộ

import { INITIAL_ALGORITHM_WEIGHTS } from '../data/mockData';

/**
 * Tính toán Điểm phù hợp (Matching Score: 0 - 100) của Thợ dựa trên 4 trọng số:
 * w1: Khoảng cách địa lý (khoảng cách càng gần điểm càng cao)
 * w2: Điểm uy tín (sao / 5.0)
 * w3: Tỷ lệ nhận việc (%)
 * w4: Tình trạng rảnh (True = 1.0, False = 0.2)
 */
export const calculateMatchingScore = (technician, categoryCode, weights = INITIAL_ALGORITHM_WEIGHTS) => {
  const currentWeights = weights[categoryCode] || {
    w1_distance: 0.35,
    w2_reputation: 0.30,
    w3_acceptance: 0.20,
    w4_availability: 0.15
  };

  const { w1_distance, w2_reputation, w3_acceptance, w4_availability } = currentWeights;

  // 1. Chuẩn hóa điểm khoảng cách (giả sử tối đa 10km, 0km = 1.0, 10km = 0.0)
  const dist = technician.distanceKm || 1.0;
  const s_dist = Math.max(0, Math.min(1, 1 - dist / 10));

  // 2. Chuẩn hóa điểm uy tín (Rating tối đa 5.0)
  const s_rep = Math.max(0, Math.min(1, (technician.rating || 4.5) / 5.0));

  // 3. Chuẩn hóa tỷ lệ nhận việc (0 - 100%)
  const s_acc = Math.max(0, Math.min(1, (technician.acceptanceRate || 90) / 100));

  // 4. Chuẩn hóa tình trạng rảnh
  const s_avail = technician.isAvailable ? 1.0 : 0.25;

  const totalScore = (
    w1_distance * s_dist +
    w2_reputation * s_rep +
    w3_acceptance * s_acc +
    w4_availability * s_avail
  ) * 100;

  return Math.round(totalScore * 10) / 10; // Làm tròn 1 chữ số thập phân, ví dụ 96.8
};

/**
 * Lọc và xếp hạng kỹ thuật viên cho một danh mục sửa chữa
 */
export const matchTechniciansForCategory = (technicians, categoryCode, weights) => {
  return technicians
    .filter(t => t.approvalStatus === 'approved' && t.categoryCodes.includes(categoryCode))
    .map(tech => ({
      ...tech,
      matchingScore: calculateMatchingScore(tech, categoryCode, weights)
    }))
    .sort((a, b) => b.matchingScore - a.matchingScore);
};
