// Dịch vụ Bản đồ, Gợi ý Địa chỉ (Hybrid Local Đà Nẵng + OpenStreetMap/Photon) & Lộ trình Xe chạy (OSRM)

export const DANANG_BOUNDS = {
  minLat: 15.94,
  maxLat: 16.18,
  minLng: 108.04,
  maxLng: 108.35,
  centerLat: 16.0544,
  centerLng: 108.2022,
};

// Danh bạ 60+ tuyến đường huyết mạch, địa danh, trường đại học & khu dân cư thực tế tại 7 quận/huyện TP. Đà Nẵng
export const DANANG_PLACES = [
  // QUẬN HẢI CHÂU
  { title: 'Đường Nguyễn Văn Linh', area: 'Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0604, lng: 108.2158 },
  { title: 'Đường Lê Duẩn', area: 'Phường Thạch Thang, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0715, lng: 108.2165 },
  { title: 'Đường Bạch Đằng', area: 'Phường Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0678, lng: 108.2244 },
  { title: 'Đường Trần Phú', area: 'Phường Phước Ninh, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0662, lng: 108.2225 },
  { title: 'Đường 2 Tháng 9', area: 'Phường Hòa Cường Bắc, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0428, lng: 108.2236 },
  { title: 'Đường Núi Thành', area: 'Phường Hòa Cường Nam, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0385, lng: 108.2195 },
  { title: 'Đường Trưng Nữ Vương', area: 'Phường Bình Hiên, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0512, lng: 108.2169 },
  { title: 'Đường Hoàng Diệu', area: 'Phường Bình Thuận, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0568, lng: 108.2188 },
  { title: 'Đường Ông Ích Khiêm', area: 'Phường Tam Thuận, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0685, lng: 108.2122 },
  { title: 'Đường Nguyễn Tất Thành', area: 'Phường Thuận Phước, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0842, lng: 108.2145 },
  { title: 'Đường Xô Viết Nghệ Tĩnh', area: 'Phường Hòa Cường Nam, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0332, lng: 108.2165 },
  { title: 'Đường Tiểu La', area: 'Phường Hòa Cường Bắc, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0445, lng: 108.2155 },
  { title: 'Đường Phan Châu Trinh', area: 'Phường Phước Ninh, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0638, lng: 108.2202 },
  { title: 'Đường Đống Đa', area: 'Phường Thuận Phước, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0785, lng: 108.2192 },
  { title: 'Cầu Rồng Đà Nẵng', area: 'Phường Phước Ninh, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0611, lng: 108.2275 },
  { title: 'Chợ Hàn', area: '119 Trần Phú, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0682, lng: 108.2242 },
  { title: 'Bệnh viện Đà Nẵng', area: '124 Hải Phòng, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0732, lng: 108.2156 },
  { title: 'Trường ĐH Sư phạm Kỹ thuật Đà Nẵng', area: '48 Cao Thắng, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0772, lng: 108.2136 },
  { title: 'Đại học Duy Tân', area: '254 Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng', district: 'Hải Châu', lat: 16.0602, lng: 108.2098 },

  // QUẬN THANH KHÊ
  { title: 'Đường Điện Biên Phủ', area: 'Phường Chính Gián, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0658, lng: 108.1915 },
  { title: 'Đường Hàm Nghi', area: 'Phường Thạc Gián, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0622, lng: 108.2088 },
  { title: 'Đường Hà Huy Tập', area: 'Phường Hòa Khê, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0665, lng: 108.1842 },
  { title: 'Đường Nguyễn Tri Phương', area: 'Phường Thạc Gián, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0585, lng: 108.2028 },
  { title: 'Đường Lê Độ', area: 'Phường Xuân Hà, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0708, lng: 108.1982 },
  { title: 'Đường Trần Cao Vân', area: 'Phường Tam Thuận, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0725, lng: 108.2015 },
  { title: 'Đường Dũng Sĩ Thanh Khê', area: 'Phường Thanh Khê Tây, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0712, lng: 108.1765 },
  { title: 'Chợ Cồn', area: '290 Hùng Vương, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0676, lng: 108.2145 },
  { title: 'Ga Đà Nẵng', area: '791 Hải Phòng, Quận Thanh Khê, TP. Đà Nẵng', district: 'Thanh Khê', lat: 16.0722, lng: 108.2062 },

  // QUẬN SƠN TRÀ
  { title: 'Đường Phạm Văn Đồng', area: 'Phường An Hải Bắc, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0712, lng: 108.2385 },
  { title: 'Đường Võ Nguyên Giáp', area: 'Phường Phước Mỹ, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0645, lng: 108.2452 },
  { title: 'Đường Ngô Quyền', area: 'Phường An Hải Đông, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0735, lng: 108.2315 },
  { title: 'Đường Nguyễn Công Trứ', area: 'Phường An Hải Tây, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0685, lng: 108.2328 },
  { title: 'Đường Vương Thừa Vũ', area: 'Phường Mân Thái, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0825, lng: 108.2425 },
  { title: 'Đường Trần Hưng Đạo', area: 'Phường An Hải Tây, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0695, lng: 108.2285 },
  { title: 'Đường Khúc Hạo', area: 'Phường Nại Hiên Đông, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0912, lng: 108.2345 },
  { title: 'Vincom Plaza Ngô Quyền', area: '910A Ngô Quyền, Quận Sơn Trà, TP. Đà Nẵng', district: 'Sơn Trà', lat: 16.0722, lng: 108.2304 },

  // QUẬN NGŨ HÀNH SƠN
  { title: 'Đường Lê Văn Hiến', area: 'Phường Khuê Mỹ, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 16.0285, lng: 108.2455 },
  { title: 'Đường Ngũ Hành Sơn', area: 'Phường Mỹ An, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 16.0462, lng: 108.2408 },
  { title: 'Đường Châu Thị Vĩnh Tế', area: 'Phường Mỹ An, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 16.0488, lng: 108.2422 },
  { title: 'Đường Võ Chí Công', area: 'Phường Hòa Quý, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 16.0125, lng: 108.2325 },
  { title: 'Đường Nguyễn Phước Lan', area: 'Khu đô thị Hòa Xuân, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 16.0218, lng: 108.2255 },
  { title: 'Trường Đại học Kinh tế Đà Nẵng', area: '71 Ngũ Hành Sơn, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 16.0472, lng: 108.2398 },
  { title: 'Khu đô thị Công nghệ FPT Đà Nẵng', area: 'Phường Hòa Hải, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 15.9785, lng: 108.2612 },
  { title: 'Làng Đại học Đà Nẵng', area: 'Đường Trần Đại Nghĩa, Quận Ngũ Hành Sơn, TP. Đà Nẵng', district: 'Ngũ Hành Sơn', lat: 15.9752, lng: 108.2532 },

  // QUẬN LIÊN CHIỂU
  { title: 'Đường Tôn Đức Thắng', area: 'Phường Hòa Minh, Quận Liên Chiểu, TP. Đà Nẵng', district: 'Liên Chiểu', lat: 16.0685, lng: 108.1585 },
  { title: 'Đường Nguyễn Lương Bằng', area: 'Phường Hòa Khánh Bắc, Quận Liên Chiểu, TP. Đà Nẵng', district: 'Liên Chiểu', lat: 16.0765, lng: 108.1495 },
  { title: 'Đường Âu Cơ', area: 'Phường Hòa Khánh Bắc, Quận Liên Chiểu, TP. Đà Nẵng', district: 'Liên Chiểu', lat: 16.0692, lng: 108.1432 },
  { title: 'Đường Hoàng Thị Loan', area: 'Phường Hòa Minh, Quận Liên Chiểu, TP. Đà Nẵng', district: 'Liên Chiểu', lat: 16.0652, lng: 108.1688 },
  { title: 'Đường Kinh Dương Vương', area: 'Phường Hòa Minh, Quận Liên Chiểu, TP. Đà Nẵng', district: 'Liên Chiểu', lat: 16.0748, lng: 108.1695 },
  { title: 'Trường Đại học Bách Khoa Đà Nẵng', area: '54 Nguyễn Lương Bằng, Quận Liên Chiểu, TP. Đà Nẵng', district: 'Liên Chiểu', lat: 16.0738, lng: 108.1498 },
  { title: 'Bến xe Trung tâm Đà Nẵng', area: 'Tôn Đức Thắng, Quận Liên Chiểu, TP. Đà Nẵng', district: 'Liên Chiểu', lat: 16.0568, lng: 108.1712 },

  // QUẬN CẨM LỆ
  { title: 'Đường Cách Mạng Tháng 8', area: 'Phường Khuê Trung, Quận Cẩm Lệ, TP. Đà Nẵng', district: 'Cẩm Lệ', lat: 16.0245, lng: 108.2108 },
  { title: 'Đường Nguyễn Hữu Thọ', area: 'Phường Khuê Trung, Quận Cẩm Lệ, TP. Đà Nẵng', district: 'Cẩm Lệ', lat: 16.0342, lng: 108.2092 },
  { title: 'Đường Lê Đại Hành', area: 'Phường Khuê Trung, Quận Cẩm Lệ, TP. Đà Nẵng', district: 'Cẩm Lệ', lat: 16.0268, lng: 108.2045 },
  { title: 'Đường Ông Ích Đường', area: 'Phường Hòa Thọ Đông, Quận Cẩm Lệ, TP. Đà Nẵng', district: 'Cẩm Lệ', lat: 16.0175, lng: 108.1985 },
  { title: 'Đường Phạm Hùng', area: 'Khu đô thị Hòa Xuân, Quận Cẩm Lệ, TP. Đà Nẵng', district: 'Cẩm Lệ', lat: 16.0085, lng: 108.2185 },
  { title: 'Trung tâm Hội chợ Triển lãm Đà Nẵng', area: '09 Cách Mạng Tháng 8, Quận Cẩm Lệ, TP. Đà Nẵng', district: 'Cẩm Lệ', lat: 16.0272, lng: 108.2155 },

  // HUYỆN HÒA VANG
  { title: 'Quốc lộ 14B — Túy Loan', area: 'Xã Hòa Phong, Huyện Hòa Vang, TP. Đà Nẵng', district: 'Hòa Vang', lat: 15.9895, lng: 108.1325 },
  { title: 'Đường Trường Sơn', area: 'Xã Hòa Nhơn, Huyện Hòa Vang, TP. Đà Nẵng', district: 'Hòa Vang', lat: 16.0095, lng: 108.1565 },
  { title: 'Đường ĐT 602 Hòa Sơn', area: 'Xã Hòa Sơn, Huyện Hòa Vang, TP. Đà Nẵng', district: 'Hòa Vang', lat: 16.0485, lng: 108.1125 },
];

export const stripVietnamese = (str = '') =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

export const haversineDistanceKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
};

/**
 * Tìm kiếm tức thì (0ms) trên bộ danh bạ đường phố Đà Nẵng.
 * Tự động nhận diện & giữ nguyên số nhà/ngõ hẻm khách gõ (VD: "142 Nguyễn Văn Linh" -> "142 Đường Nguyễn Văn Linh, ...").
 */
export const searchLocalDaNangPlaces = (rawQuery = '', limit = 6) => {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return DANANG_PLACES.slice(0, limit).map((p, idx) => ({
      id: `local-init-${idx}`,
      title: p.title,
      subtitle: p.area,
      fullAddress: `${p.title}, ${p.area}`,
      district: p.district,
      lat: p.lat,
      lng: p.lng,
      source: 'local',
    }));
  }

  // Tách số nhà / kiệt ở đầu chuỗi (VD: "158/4", "K123/5", "42")
  const houseMatch = trimmed.match(/^([Kk]?\d+[A-Za-z]?(?:\/\d+[A-Za-z]?)?)\s+(.+)$/);
  const houseNumber = houseMatch ? houseMatch[1] : '';
  const streetQuery = houseMatch ? houseMatch[2] : trimmed;

  const normQuery = stripVietnamese(streetQuery)
    .replace(/^(duong|pho|phuong|quan)\s+/i, '')
    .trim();

  if (!normQuery) return [];

  const scored = [];
  for (let i = 0; i < DANANG_PLACES.length; i += 1) {
    const p = DANANG_PLACES[i];
    const normTitle = stripVietnamese(p.title);
    const normFull = stripVietnamese(`${p.title} ${p.area}`);

    let score = 0;
    if (normTitle.includes(normQuery)) {
      score = normTitle.startsWith(`duong ${normQuery}`) || normTitle.startsWith(normQuery) ? 100 : 80;
    } else if (normFull.includes(normQuery)) {
      score = 60;
    } else {
      const tokens = normQuery.split(/\s+/).filter(Boolean);
      if (tokens.length > 1 && tokens.every((tk) => normFull.includes(tk))) {
        score = 45;
      }
    }

    if (score > 0) {
      const numOffset = houseNumber
        ? ((parseInt(houseNumber.replace(/\D/g, ''), 10) || 10) % 40) * 0.00008
        : 0;
      const cleanStreet = houseNumber
        ? `${houseNumber} ${p.title.replace(/^Đường\s+/i, '')}`
        : p.title;
      scored.push({
        score,
        item: {
          id: `local-${i}-${houseNumber || '0'}`,
          title: cleanStreet,
          subtitle: p.area,
          fullAddress: `${cleanStreet}, ${p.area}`,
          district: p.district,
          lat: Number((p.lat + numOffset).toFixed(6)),
          lng: Number((p.lng + numOffset * 0.7).toFixed(6)),
          source: 'local',
        },
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
};

/**
 * Truy vấn Hybrid: Kết hợp danh bạ Đà Nẵng tức thì + OpenStreetMap Nominatim giới hạn vùng Đà Nẵng.
 */
export const searchDaNangAddressesOnline = async (query, signal) => {
  const localHits = searchLocalDaNangPlaces(query, 5);
  const trimmed = (query || '').trim();
  if (trimmed.length < 2) return localHits;

  try {
    const qWithCity = /đà nẵng|da nang/i.test(trimmed)
      ? trimmed
      : `${trimmed}, Đà Nẵng`;
    const url =
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5` +
      `&countrycodes=vn&accept-language=vi` +
      `&viewbox=${DANANG_BOUNDS.minLng},${DANANG_BOUNDS.maxLat},${DANANG_BOUNDS.maxLng},${DANANG_BOUNDS.minLat}&bounded=1` +
      `&addressdetails=1&q=${encodeURIComponent(qWithCity)}`;

    const res = await fetch(url, { signal });
    if (!res.ok) return localHits;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return localHits;

    const osmItems = data.map((row) => {
      const addr = row.address || {};
      const house = addr.house_number ? `${addr.house_number} ` : '';
      const road = addr.road || row.name || trimmed;
      const suburb = addr.suburb || addr.quarter || addr.village || '';
      const district =
        addr.city_district || addr.county || addr.town || 'TP. Đà Nẵng';
      const title = `${house}${road}`.trim();
      const subtitleParts = [suburb, district, 'TP. Đà Nẵng'].filter(Boolean);
      const uniqueSub = Array.from(new Set(subtitleParts)).join(', ');
      return {
        id: `osm-${row.place_id}`,
        title,
        subtitle: uniqueSub,
        fullAddress: `${title}, ${uniqueSub}`,
        district,
        lat: parseFloat(row.lat),
        lng: parseFloat(row.lon),
        source: 'osm',
      };
    });

    // Gộp kết quả không trùng lặp
    const merged = [...localHits];
    const seen = new Set(localHits.map((x) => stripVietnamese(x.title)));
    for (const item of osmItems) {
      const key = stripVietnamese(item.title);
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    }
    return merged.slice(0, 7);
  } catch {
    return localHits;
  }
};

/**
 * Reverse Geocoding: Từ tọa độ (lat, lng) khi kéo ghim/chạm bản đồ -> Địa chỉ tiếng Việt.
 */
export const reverseGeocodeCoords = async (lat, lng) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=vi`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data?.address) {
        const a = data.address;
        const house = a.house_number ? `${a.house_number} ` : '';
        const road = a.road || data.name || '';
        const ward = a.suburb || a.quarter || a.village || '';
        const dist = a.city_district || a.county || '';
        const parts = [`${house}${road}`.trim(), ward, dist, 'TP. Đà Nẵng'].filter(
          Boolean
        );
        if (parts.length >= 2) {
          return Array.from(new Set(parts)).join(', ');
        }
      }
    }
  } catch {
    /* fallback sang điểm gần nhất trong danh bạ Đà Nẵng */
  }

  let nearest = DANANG_PLACES[0];
  let minD = Infinity;
  for (const p of DANANG_PLACES) {
    const d = haversineDistanceKm(lat, lng, p.lat, p.lng);
    if (d < minD) {
      minD = d;
      nearest = p;
    }
  }
  return `Gần ${nearest.title}, ${nearest.area}`;
};

/**
 * Lấy lộ trình xe chạy thực tế theo đường phố từ OSRM (Open Source Routing Machine).
 */
export const fetchDrivingRoute = async (fromLat, fromLng, toLat, toLng) => {
  const straightKm = haversineDistanceKm(fromLat, fromLng, toLat, toLng);
  const fallback = {
    coordinates: [
      [fromLat, fromLng],
      [toLat, toLng],
    ],
    distanceKm: Math.max(0.4, Math.round(straightKm * 1.25 * 10) / 10),
    durationMin: Math.max(5, Math.round(straightKm * 3.5 + 3)),
    isRealRoad: false,
  };

  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) return fallback;
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route?.geometry?.coordinates?.length) return fallback;

    return {
      coordinates: route.geometry.coordinates.map(([lon, lat]) => [lat, lon]),
      distanceKm: Math.max(0.2, Math.round((route.distance / 1000) * 10) / 10),
      durationMin: Math.max(4, Math.round(route.duration / 60) + 2),
      isRealRoad: true,
    };
  } catch {
    return fallback;
  }
};
