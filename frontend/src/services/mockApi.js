// Thuật toán Matching đa tiêu chí (MCDM) & Định vị tọa độ các quận TP. Đà Nẵng

import { INITIAL_ALGORITHM_WEIGHTS } from '../data/mockData';
import { evaluateWorkerCompliance } from '../utils/credentialUtils';
import { searchLocalDaNangPlaces } from '../utils/daNangGeo';

export const DANANG_DISTRICT_COORDS = {
  'hải châu': { lat: 16.0544, lng: 108.2022 },
  'thanh khê': { lat: 16.0660, lng: 108.1880 },
  'sơn trà': { lat: 16.0770, lng: 108.2350 },
  'ngũ hành sơn': { lat: 16.0390, lng: 108.2430 },
  'liên chiểu': { lat: 16.0640, lng: 108.1520 },
  'cẩm lệ': { lat: 16.0200, lng: 108.2100 },
  'hòa vang': { lat: 16.0150, lng: 108.1200 },
};

export const TECH_DEFAULT_COORDS = {
  'tech-1': { lat: 16.0600, lng: 108.2080 }, // Hải Châu
  'tech-2': { lat: 16.0390, lng: 108.2430 }, // Ngũ Hành Sơn
  'tech-3': { lat: 16.0770, lng: 108.2350 }, // Sơn Trà
  'tech-4': { lat: 16.0660, lng: 108.1880 }, // Thanh Khê
  'tech-5': { lat: 16.0640, lng: 108.1520 }, // Liên Chiểu
  'tech-6': { lat: 16.0200, lng: 108.2100 }, // Cẩm Lệ
};

export const resolveTechnicianCoords = (tech) => {
  if (tech?.lat && tech?.lng) {
    return { lat: Number(tech.lat), lng: Number(tech.lng) };
  }
  if (TECH_DEFAULT_COORDS[tech?.id]) {
    return TECH_DEFAULT_COORDS[tech.id];
  }
  return resolveDaNangCoords(tech?.address || tech?.operatingAreas?.[0] || 'Hải Châu');
};

export const reverseGeocodeDaNang = (lat, lng) => {
  const DISTRICT_LABELS = {
    'hải châu': 'Đường Bạch Đằng, Quận Hải Châu, TP. Đà Nẵng',
    'thanh khê': 'Đường Điện Biên Phủ, Quận Thanh Khê, TP. Đà Nẵng',
    'sơn trà': 'Đường Phạm Văn Đồng, Quận Sơn Trà, TP. Đà Nẵng',
    'ngũ hành sơn': 'Đường Lê Văn Hiến, Quận Ngũ Hành Sơn, TP. Đà Nẵng',
    'liên chiểu': 'Đường Tôn Đức Thắng, Quận Liên Chiểu, TP. Đà Nẵng',
    'cẩm lệ': 'Đường Cách Mạng Tháng 8, Quận Cẩm Lệ, TP. Đà Nẵng',
    'hòa vang': 'Quốc lộ 14B, Huyện Hòa Vang, TP. Đà Nẵng',
  };

  // Nếu tọa độ GPS nằm ngoài khu vực miền Trung (> 40 km từ tâm Đà Nẵng), giữ mặc định Hải Châu
  const distFromCenter = haversineKm(lat, lng, 16.0544, 108.2022);
  if (distFromCenter > 40) {
    return DISTRICT_LABELS['hải châu'];
  }

  let bestKey = 'hải châu';
  let bestDist = Infinity;
  for (const [key, c] of Object.entries(DANANG_DISTRICT_COORDS)) {
    const d = haversineKm(lat, lng, c.lat, c.lng);
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return DISTRICT_LABELS[bestKey];
};

export const resolveDaNangCoords = (addressText = '') => {
  if (!addressText) return DANANG_DISTRICT_COORDS['hải châu'];
  const exactMatches = searchLocalDaNangPlaces(addressText, 1);
  if (exactMatches.length > 0) {
    return { lat: exactMatches[0].lat, lng: exactMatches[0].lng };
  }
  const lower = addressText.toLowerCase();
  for (const [district, coords] of Object.entries(DANANG_DISTRICT_COORDS)) {
    if (lower.includes(district)) {
      return coords;
    }
  }
  return DANANG_DISTRICT_COORDS['hải châu'];
};

export const haversineKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
};

/**
 * Tính toán Điểm phù hợp (Matching Score: 0 - 100) của Thợ dựa trên 4 trọng số:
 * w1: Khoảng cách địa lý (bán kính tối đa R_max = 15km)
 * w2: Điểm uy tín (sao / 5.0)
 * w3: Tỷ lệ nhận việc (%)
 * w4: Tình trạng rảnh (True = 1.0, False = 0.0)
 */
export const calculateMatchingScore = (
  technician,
  categoryCode,
  weights = INITIAL_ALGORITHM_WEIGHTS,
  distanceKmOverride = null
) => {
  const currentWeights = weights[categoryCode] || {
    w1_distance: 0.35,
    w2_reputation: 0.30,
    w3_acceptance: 0.20,
    w4_availability: 0.15,
  };

  const { w1_distance, w2_reputation, w3_acceptance, w4_availability } = currentWeights;

  const dist = distanceKmOverride ?? technician.distanceKm ?? 1.0;
  const s_dist = Math.max(0, Math.min(1, 1 - dist / 15));

  const compliance = evaluateWorkerCompliance(
    technician.certificates,
    technician.categoryCodes
  );
  // Làm trơn Bayes (Bayesian Rating Smoothing: C=10 đánh giá chuẩn, m=4.5 sao trung bình sàn)
  const cPrior = 10;
  const mPrior = 4.5;
  const nRev = Number(technician.reviewsCount || 0);
  const rawRating = Number(technician.rating || 4.5);
  const bayesianRating = (cPrior * mPrior + nRev * rawRating) / (cPrior + nRev);

  const baseRep = Math.max(0, Math.min(1, bayesianRating / 5.0));
  const s_rep = Math.min(1, baseRep * (1 + compliance.reputationBonusPct));
  const s_acc = Math.max(0, Math.min(1, (technician.acceptanceRate || 90) / 100));
  const s_avail = technician.isAvailable ? 1.0 : 0.0;

  const totalScore =
    (w1_distance * s_dist +
      w2_reputation * s_rep +
      w3_acceptance * s_acc +
      w4_availability * s_avail) *
    100;

  return Math.round(totalScore * 10) / 10;
};

/**
 * Bước 1 (Lọc cứng) + Bước 2 (Chấm điểm MCDM & Xếp hạng giảm dần)
 */
export const matchTechniciansForCategory = (
  technicians,
  categoryCode,
  weights,
  customerAddress = '',
  explicitCoords = null
) => {
  const custCoords =
    explicitCoords?.lat && explicitCoords?.lng
      ? { lat: Number(explicitCoords.lat), lng: Number(explicitCoords.lng) }
      : resolveDaNangCoords(customerAddress);
  const maxRadiusKm = 15.0;

  return technicians
    .filter((t) => {
      if (t.approvalStatus !== 'approved' || !t.categoryCodes?.includes(categoryCode)) {
        return false;
      }
      const comp = evaluateWorkerCompliance(t.certificates, [categoryCode]);
      return !comp.hasExpiredSafetyCard;
    })
    .map((tech) => {
      const tCoords = resolveTechnicianCoords(tech);
      const computedDist = tCoords
        ? Math.max(0.4, haversineKm(custCoords.lat, custCoords.lng, tCoords.lat, tCoords.lng))
        : tech.distanceKm || 1.2;
      return {
        ...tech,
        lat: tCoords.lat,
        lng: tCoords.lng,
        distanceKm: computedDist,
        matchingScore: calculateMatchingScore(tech, categoryCode, weights, computedDist),
      };
    })
    .filter((tech) => tech.distanceKm <= maxRadiusKm)
    .sort((a, b) => b.matchingScore - a.matchingScore);
};
