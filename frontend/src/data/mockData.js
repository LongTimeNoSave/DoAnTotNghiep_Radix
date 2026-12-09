import { BLANK_AVATAR_SKETCH } from '../utils/avatarUtils';

// Mock Data hoàn chỉnh cho Hệ thống Kết nối Dịch vụ Sửa chữa tại nhà

export const INITIAL_CATEGORIES = [
  {
    id: 'cat-electric',
    name: 'Sửa điện dân dụng',
    code: 'electric',
    icon: 'Zap',
    shortDesc: 'Chập cháy aptomat, thay ổ cắm, đi dây an toàn, hệ thống đèn',
    minPrice: 150000,
    maxPrice: 450000,
    unit: 'lần sửa',
    popularServices: [
      'Xử lý chập cháy Aptomat / Cầu dao',
      'Thay mới ổ cắm âm tường, công tắc',
      'Lắp đặt đèn ray, đèn chùm, quạt trần',
      'Đi đường điện nổi bọc gen chống cháy'
    ]
  },
  {
    id: 'cat-plumbing',
    name: 'Sửa ống nước & Bơm',
    code: 'plumbing',
    icon: 'Droplets',
    shortDesc: 'Rò rỉ ống nước ngầm, thông tắc sàn, sửa phao bồn cầu, máy bơm',
    minPrice: 180000,
    maxPrice: 600000,
    unit: 'lần sửa',
    popularServices: [
      'Dò tìm rò rỉ nước âm tường bằng máy siêu âm',
      'Thông nghẹt bồn rửa bát, cống thoát sàn',
      'Sửa chữa / Thay thế máy bơm tăng áp',
      'Thay vòi sen, vòi nước lavabo, phao bồn'
    ]
  },
  {
    id: 'cat-hvac',
    name: 'Điện lạnh & Điều hòa',
    code: 'hvac',
    icon: 'Wind',
    shortDesc: 'Vệ sinh máy lạnh, nạp gas, sửa tủ lạnh không đông đá, rỉ nước',
    minPrice: 200000,
    maxPrice: 850000,
    unit: 'máy',
    popularServices: [
      'Vệ sinh bảo dưỡng điều hòa treo tường / âm trần',
      'Nạp bổ sung gas R32 / R410A chuẩn áp suất',
      'Sửa điều hòa chảy nước máng thoát, đóng tuyết',
      'Sửa tủ lạnh kêu to, hỏng lốc, không làm đá'
    ]
  },
  {
    id: 'cat-appliances',
    name: 'Thiết bị gia dụng lớn',
    code: 'appliances',
    icon: 'Tv',
    shortDesc: 'Sửa máy giặt rung lắc, bình nóng lạnh rò điện, máy lọc nước, bếp từ',
    minPrice: 160000,
    maxPrice: 550000,
    unit: 'thiết bị',
    popularServices: [
      'Sửa máy giặt không cấp/vắt nước, lỗi bo mạch',
      'Súc rửa bình nóng lạnh, thay thanh magie chống giật',
      'Thay lõi lọc nước RO định kỳ tận nơi',
      'Sửa bếp từ đôi kêu tít tít, báo lỗi E1-E9'
    ]
  },
  {
    id: 'cat-locksmith',
    name: 'Khóa cửa & Bản lề kính',
    code: 'locksmith',
    icon: 'Key',
    shortDesc: 'Cứu hộ mở khóa khẩn cấp 24/7, thay smartlock, chỉnh bản lề xệ',
    minPrice: 120000,
    maxPrice: 500000,
    unit: 'bộ cửa',
    popularServices: [
      'Mở khóa cửa nhà, khóa tay gạt khi mất chìa',
      'Lắp đặt & cài đặt khóa vân tay điện tử',
      'Căn chỉnh bản lề thủy lực cửa kính bị xệ cánh',
      'Sửa chữa motor & nan cửa cuốn tự động'
    ]
  },
  {
    id: 'cat-waterproofing',
    name: 'Chống thấm dột & Nứt trần',
    code: 'waterproofing',
    icon: 'ShieldAlert',
    shortDesc: 'Chống thấm sàn vệ sinh, ban công, màng khò chống dột mái tôn',
    minPrice: 250000,
    maxPrice: 1200000,
    unit: 'm²',
    popularServices: [
      'Khảo sát hiện trạng thấm nứt miễn phí 100%',
      'Bơm keo PU trương nở xử lý nứt trần bê tông',
      'Quét màng chống thấm cổ ống sàn vệ sinh',
      'Bắn vít cao su & quét keo chống dột mái tôn'
    ]
  }
];

export const INITIAL_USERS = [
  {
    id: 'usr-client-1',
    username: 'quochuy',
    email: 'quochuy@gmail.com',
    fullName: 'Phan Quốc Huy',
    phone: '0912 345 678',
    role: 'customer',
    address: '88 Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng',
    avatar: BLANK_AVATAR_SKETCH,
    status: 'active'
  },
  {
    id: 'usr-tech-1',
    username: 'vantuan_tech',
    email: 'vantuan@gmail.com',
    fullName: 'Nguyễn Văn Tuấn',
    phone: '0988 112 233',
    role: 'technician',
    address: '142 Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
    avatar: BLANK_AVATAR_SKETCH,
    status: 'active'
  },
  {
    id: 'usr-tech-2',
    username: 'quocthang_tech',
    email: 'quocthang@gmail.com',
    fullName: 'Trần Quốc Thắng',
    phone: '0977 445 566',
    role: 'technician',
    address: '45 Ngũ Hành Sơn, Quận Ngũ Hành Sơn, TP. Đà Nẵng',
    avatar: BLANK_AVATAR_SKETCH,
    status: 'active'
  },
  {
    id: 'usr-admin-1',
    username: 'admin',
    email: 'admin@radix.vn',
    fullName: 'Trần Hoàng Long (Admin)',
    phone: '0909 999 888',
    role: 'admin',
    address: 'Trụ sở Điều phối RADIX Center, Quận Hải Châu, TP. Đà Nẵng',
    avatar: BLANK_AVATAR_SKETCH,
    status: 'active'
  }
];

export const INITIAL_TECHNICIANS = [
  {
    id: 'tech-1',
    userId: 'usr-tech-1',
    fullName: 'Nguyễn Văn Tuấn',
    specialty: 'Kỹ sư Điện & Điện lạnh gia đình',
    categoryCodes: ['electric', 'hvac', 'appliances'],
    experienceYears: 9,
    phone: '0988 112 233',
    address: '142 Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng',
    distanceKm: 0.8,
    rating: 4.95,
    reviewsCount: 1240,
    acceptanceRate: 98,
    isAvailable: true,
    approvalStatus: 'approved',
    rejectionReason: '',
    completedJobs: 1380,
    estimatedEarnings: 32500000,
    avatar: BLANK_AVATAR_SKETCH,
    certificates: [
      {
        id: 'cred-t1-1',
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt (eKYC)',
        docNumber: '048091***382',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: '2022-08-14',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t1-2',
        docType: 'judicial',
        title: 'Phiếu Lý lịch tư pháp số 1',
        docNumber: 'LLTP-ĐN-2026-0419',
        issuer: 'Sở Tư pháp TP. Đà Nẵng',
        issuedDate: '2026-02-10',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t1-3',
        docType: 'safety_card',
        title: 'Thẻ An toàn điện Nhóm 3 — Bậc 4/5',
        docNumber: 'ATĐ-KV3-8821',
        issuer: 'Trung tâm Kiểm định Kỹ thuật An toàn KV III',
        issuedDate: '2026-01-20',
        expiryDate: '2028-01-20',
        verified: true
      },
      {
        id: 'cred-t1-4',
        docType: 'vocational',
        title: 'Bằng Kỹ sư Điện & Chứng nhận Daikin Inverter',
        docNumber: 'KS-ĐHBK-11042',
        issuer: 'ĐH Bách Khoa — ĐH Đà Nẵng',
        issuedDate: '2018-06-30',
        expiryDate: '',
        verified: true
      }
    ],
    operatingAreas: ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Cẩm Lệ']
  },
  {
    id: 'tech-2',
    userId: 'usr-tech-2',
    fullName: 'Trần Quốc Thắng',
    specialty: 'Chuyên gia Điện Nước & Thủy lực ngầm',
    categoryCodes: ['plumbing', 'electric'],
    experienceYears: 12,
    phone: '0977 445 566',
    address: '45 Ngũ Hành Sơn, Phường Mỹ An, Quận Ngũ Hành Sơn, TP. Đà Nẵng',
    distanceKm: 1.4,
    rating: 4.98,
    reviewsCount: 2150,
    acceptanceRate: 96,
    isAvailable: true,
    approvalStatus: 'approved',
    rejectionReason: '',
    completedJobs: 2280,
    estimatedEarnings: 45200000,
    avatar: BLANK_AVATAR_SKETCH,
    certificates: [
      {
        id: 'cred-t2-1',
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt (eKYC)',
        docNumber: '048088***109',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: '2022-04-10',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t2-2',
        docType: 'judicial',
        title: 'Phiếu Lý lịch tư pháp số 1',
        docNumber: 'LLTP-ĐN-2026-0188',
        issuer: 'Sở Tư pháp TP. Đà Nẵng',
        issuedDate: '2026-01-12',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t2-3',
        docType: 'safety_card',
        title: 'Thẻ An toàn lao động Nhóm 3 — Bậc 4/5',
        docNumber: 'ATĐ-KV3-7740',
        issuer: 'Trung tâm Kiểm định Kỹ thuật An toàn KV III',
        issuedDate: '2025-11-05',
        expiryDate: '2027-11-05',
        verified: true
      },
      {
        id: 'cred-t2-4',
        docType: 'vocational',
        title: 'Bằng Kỹ sư Cơ điện tử & Siêu âm đường ống',
        docNumber: 'CĐ-CNT-5521',
        issuer: 'Trường Cao đẳng Công nghệ Đà Nẵng',
        issuedDate: '2016-07-15',
        expiryDate: '',
        verified: true
      }
    ],
    operatingAreas: ['Ngũ Hành Sơn', 'Sơn Trà', 'Hải Châu', 'Cẩm Lệ']
  },
  {
    id: 'tech-3',
    userId: 'usr-tech-3',
    fullName: 'Lê Hoàng Nam',
    specialty: 'Kỹ thuật viên Thiết bị gia dụng & Inverter',
    categoryCodes: ['appliances', 'hvac'],
    experienceYears: 7,
    phone: '0918 334 455',
    address: '89 Ngô Quyền, Phường An Hải Bắc, Quận Sơn Trà, TP. Đà Nẵng',
    distanceKm: 2.1,
    rating: 4.91,
    reviewsCount: 980,
    acceptanceRate: 94,
    isAvailable: true,
    approvalStatus: 'approved',
    rejectionReason: '',
    completedJobs: 1040,
    estimatedEarnings: 27800000,
    avatar: BLANK_AVATAR_SKETCH,
    certificates: [
      {
        id: 'cred-t3-1',
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt',
        docNumber: '048094***721',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: '2023-02-18',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t3-2',
        docType: 'judicial',
        title: 'Xác nhận nhân thân VNeID mức 2',
        docNumber: 'VNEID-ĐN-9023',
        issuer: 'Công an Quận Sơn Trà, TP. Đà Nẵng',
        issuedDate: '2026-03-01',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t3-3',
        docType: 'safety_card',
        title: 'Thẻ An toàn điện & Thiết bị áp lực gas R32',
        docNumber: 'ATĐ-ĐN-6392',
        issuer: 'Sở LĐ-TB&XH TP. Đà Nẵng',
        issuedDate: '2025-09-20',
        expiryDate: '2027-09-20',
        verified: true
      },
      {
        id: 'cred-t3-4',
        docType: 'vocational',
        title: 'Chứng nhận Kỹ thuật viên Ủy quyền Daikin / Panasonic',
        docNumber: 'DK-PRO-2024-88',
        issuer: 'Daikin Air Conditioning Vietnam',
        issuedDate: '2024-04-12',
        expiryDate: '',
        verified: true
      }
    ],
    operatingAreas: ['Sơn Trà', 'Hải Châu', 'Ngũ Hành Sơn', 'Liên Chiểu']
  },
  {
    id: 'tech-4',
    userId: 'usr-tech-4',
    fullName: 'Võ Minh Trí',
    specialty: 'Chuyên gia Khóa số & Cửa kính thủy lực',
    categoryCodes: ['locksmith'],
    experienceYears: 10,
    phone: '0933 667 788',
    address: '12 Điện Biên Phủ, Phường Chính Gián, Quận Thanh Khê, TP. Đà Nẵng',
    distanceKm: 2.6,
    rating: 4.99,
    reviewsCount: 1820,
    acceptanceRate: 99,
    isAvailable: false,
    approvalStatus: 'approved',
    rejectionReason: '',
    completedJobs: 1950,
    estimatedEarnings: 38400000,
    avatar: BLANK_AVATAR_SKETCH,
    certificates: [
      {
        id: 'cred-t4-1',
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt',
        docNumber: '048089***614',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: '2022-10-05',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t4-2',
        docType: 'judicial',
        title: 'Phiếu Lý lịch tư pháp số 1 (Đặc thù ngành Khóa)',
        docNumber: 'LLTP-ĐN-2026-0094',
        issuer: 'Sở Tư pháp TP. Đà Nẵng',
        issuedDate: '2026-01-25',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t4-3',
        docType: 'vocational',
        title: 'Biên bản sát hạch Khóa điện tử & Bản lề thủy lực bậc cao',
        docNumber: 'RDX-SKILL-2025-19',
        issuer: 'Hội đồng Kỹ thuật RADIX Đà Nẵng',
        issuedDate: '2025-05-18',
        expiryDate: '',
        verified: true
      }
    ],
    operatingAreas: ['Thanh Khê', 'Hải Châu', 'Liên Chiểu', 'Cẩm Lệ']
  },
  {
    id: 'tech-5',
    userId: 'usr-tech-5',
    fullName: 'Đặng Hữu Phúc (Hồ sơ mới)',
    specialty: 'Thợ Chống thấm trần & Mái dột',
    categoryCodes: ['waterproofing'],
    experienceYears: 4,
    phone: '0945 778 899',
    address: '215 Tôn Đức Thắng, Phường Hòa Minh, Quận Liên Chiểu, TP. Đà Nẵng',
    distanceKm: 3.5,
    rating: 4.75,
    reviewsCount: 65,
    acceptanceRate: 90,
    isAvailable: true,
    approvalStatus: 'pending',
    rejectionReason: '',
    completedJobs: 70,
    estimatedEarnings: 8500000,
    avatar: BLANK_AVATAR_SKETCH,
    certificates: [
      {
        id: 'cred-t5-1',
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt',
        docNumber: '048097***205',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: '2023-07-22',
        expiryDate: '',
        verified: false
      },
      {
        id: 'cred-t5-2',
        docType: 'judicial',
        title: 'Giấy xác nhận hạnh kiểm cư trú',
        docNumber: 'XNHK-LC-2026-312',
        issuer: 'Công an Phường Hòa Minh, Quận Liên Chiểu',
        issuedDate: '2026-10-02',
        expiryDate: '',
        verified: false
      },
      {
        id: 'cred-t5-3',
        docType: 'safety_card',
        title: 'Thẻ An toàn làm việc trên cao (Nhóm 3)',
        docNumber: 'AT-CA-2026-441',
        issuer: 'Trung tâm Huấn luyện ATVSLĐ Đà Nẵng',
        issuedDate: '2026-08-15',
        expiryDate: '2028-08-15',
        verified: false
      },
      {
        id: 'cred-t5-4',
        docType: 'vocational',
        title: 'Bằng Trung cấp Xây dựng & Thi công màng Sika',
        docNumber: 'TC-XD-4091',
        issuer: 'Trường Cao đẳng Nghề Đà Nẵng',
        issuedDate: '2022-06-20',
        expiryDate: '',
        verified: false
      }
    ],
    operatingAreas: ['Liên Chiểu', 'Thanh Khê', 'Hải Châu']
  },
  {
    id: 'tech-6',
    userId: 'usr-tech-6',
    fullName: 'Phạm Bá Toàn (Bị từ chối)',
    specialty: 'Thợ Điện dân dụng tự do',
    categoryCodes: ['electric'],
    experienceYears: 1,
    phone: '0966 889 900',
    address: '77 Cách Mạng Tháng 8, Phường Khuê Trung, Quận Cẩm Lệ, TP. Đà Nẵng',
    distanceKm: 4.2,
    rating: 4.30,
    reviewsCount: 18,
    acceptanceRate: 75,
    isAvailable: false,
    approvalStatus: 'rejected',
    rejectionReason: 'Thẻ An toàn điện Nhóm 3 đã quá hạn 24 tháng (hết hạn 03/2025) và chưa bổ sung Phiếu Lý lịch tư pháp số 1.',
    completedJobs: 18,
    estimatedEarnings: 2100000,
    avatar: BLANK_AVATAR_SKETCH,
    certificates: [
      {
        id: 'cred-t6-1',
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt',
        docNumber: '048099***518',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: '2023-11-04',
        expiryDate: '',
        verified: true
      },
      {
        id: 'cred-t6-2',
        docType: 'safety_card',
        title: 'Thẻ An toàn điện Nhóm 3 — Bậc 2/5',
        docNumber: 'ATĐ-2023-109',
        issuer: 'Trung tâm Huấn luyện ATVSLĐ',
        issuedDate: '2023-03-10',
        expiryDate: '2025-03-10',
        verified: false
      }
    ],
    operatingAreas: ['Cẩm Lệ']
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-2026-001',
    orderNumber: 'RDX-9821',
    customerId: 'usr-client-1',
    customerName: 'Phan Quốc Huy',
    customerPhone: '0912 345 678',
    customerAddress: '88 Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng',
    latitude: 16.0604,
    longitude: 108.2158,
    categoryCode: 'electric',
    categoryName: 'Sửa điện dân dụng',
    serviceTitle: 'Chập cầu dao tổng tầng 2 & Mất điện ổ cắm bếp',
    description: 'Sau cơn mưa chiều nay tầng 2 bốc khói nhẹ ở aptomat, nhảy cầu dao liên tục, bếp từ cắm vào không lên điện.',
    urgency: 'immediate', // immediate | scheduled
    scheduledTime: 'Cấp tốc (15-30 phút)',
    estimatedPrice: '250.000 đ - 400.000 đ',
    finalPrice: 320000,
    priceNote: '',
    paymentMethod: 'bank_transfer',
    paymentStatus: 'unpaid',
    paymentReference: '',
    paidAt: null,
    technicianId: 'tech-1',
    technicianName: 'Nguyễn Văn Tuấn',
    technicianPhone: '0988 112 233',
    technicianAvatar: BLANK_AVATAR_SKETCH,
    status: 'in_progress', // pending -> accepted -> in_progress -> completed -> finished (reviewed) -> cancelled
    createdAt: '2026-11-20T17:45:00Z',
    acceptedAt: '2026-11-20T17:50:00Z',
    startedAt: '2026-11-20T18:10:00Z',
    completedAt: null,
    warrantyCode: '',
    warrantyExpiresAt: null,
    rating: null,
    reviewComment: ''
  },
  {
    id: 'ORD-2026-002',
    orderNumber: 'RDX-9818',
    customerId: 'usr-client-1',
    customerName: 'Phan Quốc Huy',
    customerPhone: '0912 345 678',
    customerAddress: '156 Bạch Đằng, Phường Hải Châu I, Quận Hải Châu, TP. Đà Nẵng',
    latitude: 16.0678,
    longitude: 108.2244,
    categoryCode: 'hvac',
    categoryName: 'Điện lạnh & Điều hòa',
    serviceTitle: 'Vệ sinh 2 máy lạnh Daikin Inverter & Nạp thêm gas',
    description: 'Điều hòa phòng ngủ bật 20 độ vẫn không mát, quạt kêu rè rè cần thợ chuyên Daikin kiểm tra vệ sinh sạch sẽ.',
    urgency: 'scheduled',
    scheduledTime: 'Hôm nay, 19:30',
    estimatedPrice: '400.000 đ - 600.000 đ',
    finalPrice: 500000,
    priceNote: 'Vệ sinh sâu dàn nóng/lạnh 2 máy (300.000đ) + nạp bổ sung 25 PSI gas R32 chuẩn Daikin (200.000đ).',
    paymentMethod: 'bank_transfer',
    paymentStatus: 'unpaid',
    paymentReference: '',
    paidAt: null,
    technicianId: 'tech-1',
    technicianName: 'Nguyễn Văn Tuấn',
    technicianPhone: '0988 112 233',
    technicianAvatar: BLANK_AVATAR_SKETCH,
    status: 'completed', // Thợ đã báo hoàn thành -> Khách cần bấm nghiệm thu & đánh giá
    createdAt: '2026-11-20T14:20:00Z',
    acceptedAt: '2026-11-20T14:25:00Z',
    startedAt: '2026-11-20T15:00:00Z',
    completedAt: '2026-11-20T16:15:00Z',
    warrantyCode: '',
    warrantyExpiresAt: null,
    rating: null,
    reviewComment: ''
  },
  {
    id: 'ORD-2026-003',
    orderNumber: 'RDX-9780',
    customerId: 'usr-client-1',
    customerName: 'Phan Quốc Huy',
    customerPhone: '0912 345 678',
    customerAddress: '42 Võ Nguyên Giáp, Phường Phước Mỹ, Quận Sơn Trà, TP. Đà Nẵng',
    latitude: 16.0635,
    longitude: 108.2452,
    categoryCode: 'plumbing',
    categoryName: 'Sửa ống nước & Bơm',
    serviceTitle: 'Thông tắc bồn rửa chén & Dò rỉ van nước cấp',
    description: 'Nước xả trào ngược lên bồn rửa chén, nước rỉ nhỏ giọt dưới đáy tủ bếp ẩm mốc sàn gỗ.',
    urgency: 'immediate',
    scheduledTime: '15-20 phút',
    estimatedPrice: '200.000 đ - 350.000 đ',
    finalPrice: 280000,
    priceNote: 'Thông tắc ống thoát bằng máy lò xo chuyên dụng + thay mới dây cấp inox 304.',
    paymentMethod: 'bank_transfer',
    paymentStatus: 'paid',
    paymentReference: 'VQR-RDX-9780',
    paidAt: '2026-11-18T10:45:00Z',
    technicianId: 'tech-2',
    technicianName: 'Trần Quốc Thắng',
    technicianPhone: '0977 445 566',
    technicianAvatar: BLANK_AVATAR_SKETCH,
    status: 'finished',
    createdAt: '2026-11-18T09:10:00Z',
    acceptedAt: '2026-11-18T09:15:00Z',
    startedAt: '2026-11-18T09:35:00Z',
    completedAt: '2026-11-18T10:40:00Z',
    warrantyCode: 'RD-BH-RDX-9780',
    warrantyExpiresAt: '2026-12-18T10:45:00Z',
    rating: 5,
    reviewComment: 'Thợ Thắng có mặt rất đúng giờ (khoảng 15 phút), làm việc sạch sẽ, mang đầy đủ máy lò xo thông cống và thay phụ tùng chính hãng.'
  },
  {
    id: 'ORD-2026-004',
    orderNumber: 'RDX-9825',
    customerId: 'usr-client-2',
    customerName: 'Lê Minh Hằng',
    customerPhone: '0938 123 789',
    customerAddress: '210 Điện Biên Phủ, Phường Chính Gián, Quận Thanh Khê, TP. Đà Nẵng',
    latitude: 16.0658,
    longitude: 108.1915,
    categoryCode: 'locksmith',
    categoryName: 'Khóa cửa & Bản lề kính',
    serviceTitle: 'Kẹt chìa khóa chống trộm cửa cuốn',
    description: 'Chìa khóa cắm vào ổ bị gãy một nửa bên trong, không thể mở cửa cuốn vào nhà được.',
    urgency: 'immediate',
    scheduledTime: 'Cấp tốc 15 phút',
    estimatedPrice: '200.000 đ - 350.000 đ',
    finalPrice: null,
    priceNote: '',
    paymentMethod: 'cash',
    paymentStatus: 'unpaid',
    paymentReference: '',
    paidAt: null,
    technicianId: null, // Đang chờ thợ nhận
    technicianName: null,
    technicianPhone: null,
    technicianAvatar: null,
    status: 'pending',
    createdAt: '2026-11-20T18:30:00Z',
    acceptedAt: null,
    startedAt: null,
    completedAt: null,
    warrantyCode: '',
    warrantyExpiresAt: null,
    rating: null,
    reviewComment: ''
  }
];

export const INITIAL_CHATS = {
  'ORD-2026-001': [
    {
      id: 'msg-1',
      senderId: 'usr-client-1',
      senderName: 'Phan Quốc Huy',
      text: 'Chào anh Tuấn, tình hình aptomat nhà em bị nhảy cầu dao liên tục, anh tới kiểm tra giúp em với nhé!',
      timestamp: '17:51'
    },
    {
      id: 'msg-2',
      senderId: 'usr-tech-1',
      senderName: 'Thợ Tuấn',
      text: 'Chào bạn Huy! Mình vừa nhận đơn và đang di chuyển từ trạm Hải Châu dọc đường Nguyễn Văn Linh qua nhà bạn đây rồi. Tầm 10 phút nữa mình có mặt nhé.',
      timestamp: '17:52'
    },
    {
      id: 'msg-3',
      senderId: 'usr-tech-1',
      senderName: 'Thợ Tuấn',
      text: 'Bạn lưu ý tạm thời gạt tắt cầu dao tổng giúp mình để đảm bảo an toàn điện cho các thiết bị khác trong nhà nhé!',
      timestamp: '17:53'
    },
    {
      id: 'msg-4',
      senderId: 'usr-client-1',
      senderName: 'Phan Quốc Huy',
      text: 'Dạ em vừa ngắt cầu dao tổng rồi anh. Em ở số 88 Nguyễn Văn Linh cửa cuốn màu ghi ạ.',
      timestamp: '17:54'
    }
  ]
};

// Cấu hình trọng số thuật toán Matching mặc định (Tổng = 1.0)
export const INITIAL_ALGORITHM_WEIGHTS = {
  electric: {
    w1_distance: 0.35,     // Trọng số Khoảng cách địa lý
    w2_reputation: 0.30,   // Trọng số Điểm uy tín
    w3_acceptance: 0.20,   // Trọng số Tỷ lệ nhận việc
    w4_availability: 0.15  // Trọng số Tình trạng rảnh
  },
  plumbing: {
    w1_distance: 0.40,
    w2_reputation: 0.25,
    w3_acceptance: 0.20,
    w4_availability: 0.15
  },
  hvac: {
    w1_distance: 0.30,
    w2_reputation: 0.35,
    w3_acceptance: 0.20,
    w4_availability: 0.15
  },
  appliances: {
    w1_distance: 0.30,
    w2_reputation: 0.35,
    w3_acceptance: 0.20,
    w4_availability: 0.15
  },
  locksmith: {
    w1_distance: 0.50,     // Khóa khẩn cấp thì khoảng cách tối quan trọng
    w2_reputation: 0.20,
    w3_acceptance: 0.15,
    w4_availability: 0.15
  },
  waterproofing: {
    w1_distance: 0.25,
    w2_reputation: 0.45,   // Chống thấm cần tay nghề kỹ thuật cao
    w3_acceptance: 0.15,
    w4_availability: 0.15
  }
};

export const INITIAL_DISPUTES = [
  {
    id: 'DSP-001',
    orderId: 'ORD-2026-003',
    customerName: 'Phan Quốc Huy',
    technicianName: 'Trần Quốc Thắng',
    categoryName: 'Sửa ống nước & Bơm',
    issueType: 'Phản ánh thời gian bảo hành',
    description: 'Khách hàng thắc mắc về van nước vừa thay có được cấp phiếu bảo hành điện tử 30 ngày trên app không.',
    status: 'resolved', // pending | in_review | resolved
    resolutionNote: 'Admin đã kiểm tra mã bảo hành điện tử RD-BH-30D tự động kích hoạt trong mục Lịch sử đơn hàng, đã gọi giải thích cho khách.',
    createdAt: '2026-11-19T08:30:00Z'
  },
  {
    id: 'DSP-002',
    orderId: 'ORD-2026-905',
    customerName: 'Hoàng Văn Bách',
    technicianName: 'Nguyễn Văn Tuấn',
    categoryName: 'Điện lạnh',
    issueType: 'Khiếu nại phát sinh chi phí linh kiện',
    description: 'Thợ báo giá thay tụ đề 150k ngoài tiền công vệ sinh máy lạnh nhưng khách cho rằng trong ứng dụng ghi bao trọn gói.',
    status: 'in_review',
    resolutionNote: 'Đang liên hệ thợ Tuấn yêu cầu cung cấp hóa đơn linh kiện xuất xứ Daikin để đối chiếu bảng giá chuẩn của sàn.',
    createdAt: '2026-11-20T10:15:00Z'
  }
];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    orderId: 'ORD-2026-003',
    customerName: 'Phan Quốc Huy',
    technicianId: 'tech-2',
    technicianName: 'Trần Quốc Thắng',
    rating: 5,
    comment: 'Thợ Thắng có mặt rất đúng giờ (khoảng 15 phút), làm việc sạch sẽ, mang đầy đủ máy lò xo thông cống và thay phụ tùng chính hãng.',
    createdAt: '2026-11-18T10:45:00Z',
    status: 'visible' // visible | hidden (bị Admin ẩn vì vi phạm)
  },
  {
    id: 'rev-2',
    orderId: 'ORD-2026-880',
    customerName: 'Nguyễn Thu Thủy',
    technicianId: 'tech-1',
    technicianName: 'Nguyễn Văn Tuấn',
    rating: 5,
    comment: 'Tay nghề rất cứng, tháo máy lạnh và lắp lại cẩn thận, đo gas chuẩn áp kế không vẽ vời thêm dịch vụ.',
    createdAt: '2026-11-17T15:20:00Z',
    status: 'visible'
  },
  {
    id: 'rev-3',
    orderId: 'ORD-2026-720',
    customerName: 'User ẩn danh (Nghi ngờ spam)',
    technicianId: 'tech-1',
    technicianName: 'Nguyễn Văn Tuấn',
    rating: 1,
    comment: 'Dịch vụ chán vl gọi mãi không nghe máy lừa đảo mng đừng gọi số 0988xxxxxx nha',
    createdAt: '2026-11-15T11:00:00Z',
    status: 'hidden' // Đã bị Admin ẩn vì chứa ngôn từ thù ghét/sai sự thật
  }
];

export const ADMIN_STATS = {
  totalOrders: 1420,
  successfulMatches: 1385,
  matchSuccessRate: 97.5,
  activeTechnicians: 48,
  pendingApprovals: 3,
  revenueMonth: 485000000,
  avgDispatchTimeSeconds: 42,
  orderChartData: [
    { month: 'T6', orders: 180, matched: 172 },
    { month: 'T7', orders: 210, matched: 204 },
    { month: 'T8', orders: 245, matched: 238 },
    { month: 'T9', orders: 290, matched: 284 },
    { month: 'T10', orders: 340, matched: 332 },
    { month: 'T11 (Nay)', orders: 420, matched: 412 }
  ],
  serviceDistribution: [
    { name: 'Sửa điện', percentage: 32 },
    { name: 'Sửa nước', percentage: 26 },
    { name: 'Điều hòa / Điện lạnh', percentage: 22 },
    { name: 'Đồ gia dụng', percentage: 11 },
    { name: 'Khóa & Khác', percentage: 9 }
  ]
};
