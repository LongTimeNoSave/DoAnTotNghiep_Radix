import { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_TECHNICIANS,
  INITIAL_ORDERS,
  INITIAL_CHATS,
  INITIAL_ALGORITHM_WEIGHTS,
  INITIAL_DISPUTES,
  INITIAL_REVIEWS,
  INITIAL_USERS
} from '../data/mockData';
import {
  backendApi,
  mapCategoryFromApi,
  mapTechnicianFromApi,
  mapOrderFromApi,
  mapDisputeFromApi,
  mapReviewFromApi
} from '../services/backendApi';
import {
  matchTechniciansForCategory,
  resolveDaNangCoords
} from '../services/mockApi';
import { normalizeCertificatesList } from '../utils/credentialUtils';
import { resolveAvatarSrc } from '../utils/avatarUtils';
import { evaluateOrderAcceptConflict } from '../utils/scheduleUtils';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  // 1. Categories
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('radix_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  // 2. Technicians
  const [technicians, setTechnicians] = useState(() => {
    const saved = localStorage.getItem('radix_technicians_dn_v2');
    const list = saved ? JSON.parse(saved) : INITIAL_TECHNICIANS;
    return list.map((t) => ({ ...t, avatar: resolveAvatarSrc(t.avatar) }));
  });

  // 3. Orders
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('radix_orders_dn_v2');
    const list = saved ? JSON.parse(saved) : INITIAL_ORDERS;
    return list.map((o) => ({
      ...o,
      technicianAvatar: o.technicianId ? resolveAvatarSrc(o.technicianAvatar) : null,
    }));
  });

  // 4. Chats (Key: orderId)
  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem('radix_chats_dn_v2');
    return saved ? JSON.parse(saved) : INITIAL_CHATS;
  });

  // 5. Algorithm Weights
  const [algorithmWeights, setAlgorithmWeights] = useState(() => {
    const saved = localStorage.getItem('radix_algorithm_weights');
    return saved ? JSON.parse(saved) : INITIAL_ALGORITHM_WEIGHTS;
  });

  // 6. Disputes
  const [disputes, setDisputes] = useState(() => {
    const saved = localStorage.getItem('radix_disputes');
    return saved ? JSON.parse(saved) : INITIAL_DISPUTES;
  });

  // 7. Reviews
  const [reviews, setReviews] = useState(() => {
    const saved = localStorage.getItem('radix_reviews');
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  // 8. Users
  const [usersList, setUsersList] = useState(() => {
    const saved = localStorage.getItem('radix_users_dn_v2');
    const list = saved ? JSON.parse(saved) : INITIAL_USERS;
    return list.map((u) => ({ ...u, avatar: resolveAvatarSrc(u.avatar) }));
  });

  // 9. Favorite Technicians theo từng User ID (Mặc định rỗng [], không gán cứng tech-1)
  const getStoredActiveUserId = () => {
    try {
      const u = JSON.parse(localStorage.getItem('radix_auth_user') || 'null');
      return u?.id || 'guest';
    } catch {
      return 'guest';
    }
  };

  const [activeFavUserId, setActiveFavUserId] = useState(getStoredActiveUserId);
  const [favoritesByUser, setFavoritesByUser] = useState(() => {
    localStorage.removeItem('radix_favorite_techs'); // Xóa dữ liệu mẫu ['tech-1'] cũ gây lệch số đếm
    try {
      const saved = localStorage.getItem('radix_favorites_by_user_v2');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // 10. Theo dõi tin nhắn chưa đọc giữa Thợ & Khách (lưu theo từng tài khoản)
  const [activeChatOrderId, setActiveChatOrderId] = useState(null);
  const activeChatOrderIdRef = useRef(null);
  useEffect(() => {
    activeChatOrderIdRef.current = activeChatOrderId;
  }, [activeChatOrderId]);

  const [chatReadByUser, setChatReadByUser] = useState(() => {
    try {
      const saved = localStorage.getItem('radix_chat_read_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [latestIncomingChatToast, setLatestIncomingChatToast] = useState(null);
  const prevPeerMsgCountRef = useRef({});
  const toastTimerRef = useRef(null);

  // Chỉ tính các ID thợ thực sự tồn tại trong danh sách thợ hiện tại
  const favoriteTechIds = useMemo(() => {
    if (!activeFavUserId || activeFavUserId === 'guest') return [];
    const rawIds = favoritesByUser[activeFavUserId] || [];
    const validIds = new Set(technicians.map((t) => t.id));
    return rawIds.filter((id) => validIds.has(id));
  }, [favoritesByUser, activeFavUserId, technicians]);

  // Đồng bộ LocalStorage
  useEffect(() => { localStorage.setItem('radix_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('radix_technicians_dn_v2', JSON.stringify(technicians)); }, [technicians]);
  useEffect(() => { localStorage.setItem('radix_orders_dn_v2', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('radix_chats_dn_v2', JSON.stringify(chats)); }, [chats]);
  useEffect(() => { localStorage.setItem('radix_algorithm_weights', JSON.stringify(algorithmWeights)); }, [algorithmWeights]);
  useEffect(() => { localStorage.setItem('radix_disputes', JSON.stringify(disputes)); }, [disputes]);
  useEffect(() => { localStorage.setItem('radix_reviews', JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { localStorage.setItem('radix_users_dn_v2', JSON.stringify(usersList)); }, [usersList]);
  useEffect(() => { localStorage.setItem('radix_favorites_by_user_v2', JSON.stringify(favoritesByUser)); }, [favoritesByUser]);
  useEffect(() => { localStorage.setItem('radix_chat_read_v1', JSON.stringify(chatReadByUser)); }, [chatReadByUser]);

  // Hàm đồng bộ toàn diện với Backend theo đúng phân quyền hiện tại (Public / Worker / Admin)
  const refreshBackendData = async () => {
    try {
      await backendApi.ping();
      setIsBackendOnline(true);

      const token = localStorage.getItem('radix_access_token');
      const activeRole = localStorage.getItem('radix_auth_role');

      const [apiCats, apiPublicTechs] = await Promise.all([
        backendApi.getCategories(),
        backendApi.getTechnicians(),
      ]);

      if (Array.isArray(apiCats) && apiCats.length > 0) {
        setCategories(apiCats.map(mapCategoryFromApi));
      }

      // 1. Nếu là Admin đã có JWT -> Tải TOÀN BỘ hồ sơ thợ (pending + approved + rejected) & danh sách User từ PostgreSQL
      if (token && activeRole === 'admin') {
        try {
          const [adminTechs, adminUsers] = await Promise.all([
            backendApi.getAdminTechnicians(),
            backendApi.getAdminUsers(),
          ]);

          if (Array.isArray(adminTechs)) {
            const mappedAdminTechs = adminTechs.map(mapTechnicianFromApi);
            const backendIds = new Set(mappedAdminTechs.map((t) => t.id));
            setTechnicians((prev) => {
              // Giữ lại các bản ghi tạo cục bộ khi offline (nếu có) chưa có trên DB
              const localOnly = prev.filter(
                (t) =>
                  !backendIds.has(t.id) &&
                  t.approvalStatus !== 'approved' &&
                  String(t.id).startsWith('usr-')
              );
              return [...localOnly, ...mappedAdminTechs];
            });
          }

          if (Array.isArray(adminUsers) && adminUsers.length > 0) {
            setUsersList(
              adminUsers.map((u) => ({
                id: u.id,
                username: u.username,
                fullName: u.full_name || u.username,
                email: u.email,
                phone: u.phone || '0905 000 000',
                role: u.role,
                avatar: resolveAvatarSrc(u.avatar_url),
                status: u.is_active ? 'active' : 'locked',
                createdAt: u.date_joined?.slice(0, 10) || '2026-03-30',
              }))
            );
          }
        } catch {
          // Nếu token chưa phải quyền admin trên DB thì fallback sang danh sách public
        }
      } else if (Array.isArray(apiPublicTechs) && apiPublicTechs.length > 0) {
        // 2. Với Khách hàng / Vãng lai / Thợ -> Ghép danh sách thợ đã duyệt từ DB + các hồ sơ pending/rejected cục bộ
        const mappedPublic = apiPublicTechs.map(mapTechnicianFromApi);
        const publicIds = new Set(mappedPublic.map((t) => t.id));
        setTechnicians((prev) => {
          const nonApproved = prev.filter(
            (t) => t.approvalStatus !== 'approved' && !publicIds.has(t.id)
          );
          return [...mappedPublic, ...nonApproved];
        });
      }

      // 3. Nếu đang đăng nhập vai trò Thợ -> Tải chính xác hồ sơ cá nhân của thợ đó (kể cả đang pending / rejected)
      if (token && activeRole === 'technician') {
        try {
          const myTechRaw = await backendApi.getWorkerProfile();
          if (myTechRaw?.id) {
            const mappedMe = mapTechnicianFromApi(myTechRaw);
            setTechnicians((prev) => {
              const exists = prev.some(
                (t) => t.id === mappedMe.id || t.userId === mappedMe.id
              );
              if (exists) {
                return prev.map((t) =>
                  t.id === mappedMe.id || t.userId === mappedMe.id ? mappedMe : t
                );
              }
              return [mappedMe, ...prev];
            });
          }
        } catch {
          /* ignore */
        }
      }

      // 4. Đồng bộ danh sách Thợ yêu thích từ PostgreSQL cho Khách hàng đang đăng nhập
      const currentUid = getStoredActiveUserId();
      setActiveFavUserId(currentUid);
      if (token && activeRole === 'customer' && currentUid !== 'guest') {
        try {
          const apiFavs = await backendApi.getFavorites();
          if (Array.isArray(apiFavs)) {
            setFavoritesByUser((prev) => ({
              ...prev,
              [currentUid]: apiFavs.map((f) => f.id),
            }));
          }
        } catch {
          /* ignore */
        }
      }

      // 5. Đồng bộ danh sách đơn hàng, tranh chấp, đánh giá & trọng số thật từ PostgreSQL
      if (token) {
        const apiOrders = await backendApi.getOrders();
        if (Array.isArray(apiOrders)) {
          setOrders(apiOrders.map(mapOrderFromApi));
        }

        try {
          const apiDisputes = await backendApi.getDisputes();
          if (Array.isArray(apiDisputes)) {
            setDisputes(apiDisputes.map(mapDisputeFromApi));
          }
        } catch {
          /* ignore */
        }

        if (activeRole === 'admin') {
          try {
            const [apiReviews, apiWeights] = await Promise.all([
              backendApi.getAdminReviews(),
              backendApi.getWeights(),
            ]);
            if (Array.isArray(apiReviews)) {
              setReviews(apiReviews.map(mapReviewFromApi));
            }
            if (Array.isArray(apiWeights) && apiWeights.length > 0) {
              const weightMap = {};
              apiWeights.forEach((w) => {
                const code = w.category_code || w.category;
                if (code) {
                  weightMap[code] = {
                    w1: Number(w.w1),
                    w2: Number(w.w2),
                    w3: Number(w.w3),
                    w4: Number(w.w4),
                  };
                }
              });
              if (Object.keys(weightMap).length > 0) {
                setAlgorithmWeights((prev) => ({ ...prev, ...weightMap }));
              }
            }
          } catch {
            /* ignore */
          }
        }
      }
    } catch {
      setActiveFavUserId(getStoredActiveUserId());
      setIsBackendOnline(false);
    }
  };

  // Kiểm tra kết nối Backend Django + PostGIS khi khởi chạy & mỗi khi đổi tài khoản / vai trò
  useEffect(() => {
    refreshBackendData();
    const handleAuthChange = () => {
      setActiveFavUserId(getStoredActiveUserId());
      refreshBackendData();
    };
    window.addEventListener('radix-auth-changed', handleAuthChange);
    return () => {
      window.removeEventListener('radix-auth-changed', handleAuthChange);
    };
  }, []);

  // ================= CÁC HÀM XỬ LÝ NGHIỆP VỤ (ACTIONS) =================

  // --- Khách hàng đặt đơn mới ---
  const createOrder = (orderData) => {
    const newId = `ORD-2026-${String(orders.length + 1).padStart(3, '0')}`;
    const newNumber = `RDX-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = {
      id: newId,
      orderNumber: newNumber,
      customerId: orderData.customerId || 'usr-client-1',
      customerName: orderData.customerName || 'Khách hàng',
      customerPhone: orderData.customerPhone || '0912 345 678',
      customerAddress: orderData.customerAddress || 'Quận Hải Châu, TP. Đà Nẵng',
      categoryCode: orderData.categoryCode,
      categoryName: orderData.categoryName,
      serviceTitle: orderData.serviceTitle || `Yêu cầu dịch vụ ${orderData.categoryName}`,
      description: orderData.description,
      urgency: orderData.urgency || 'immediate',
      scheduledTime: orderData.scheduledTime || 'Cấp tốc 15-30 phút',
      estimatedPrice: orderData.estimatedPrice || '200.000 đ - 400.000 đ',
      finalPrice: null,
      paymentMethod: orderData.paymentMethod || 'cash',
      paymentStatus: 'unpaid',
      paymentReference: '',
      paidAt: null,
      latitude: orderData.latitude || null,
      longitude: orderData.longitude || null,
      technicianId: orderData.selectedTechnicianId || null,
      technicianName: orderData.selectedTechnicianName || null,
      technicianPhone: orderData.selectedTechnicianPhone || null,
      technicianAvatar: orderData.selectedTechnicianAvatar || null,
      status: orderData.selectedTechnicianId ? 'accepted' : 'pending',
      createdAt: new Date().toISOString(),
      acceptedAt: orderData.selectedTechnicianId ? new Date().toISOString() : null,
      startedAt: null,
      completedAt: null,
      rating: null,
      reviewComment: ''
    };

    setOrders(prev => [newOrder, ...prev]);

    // Tạo tin nhắn khởi tạo trong phòng chat của đơn hàng
    if (orderData.selectedTechnicianId) {
      setChats(prev => ({
        ...prev,
        [newId]: [
          {
            id: 'msg-' + Date.now(),
            senderId: 'system',
            senderName: 'Hệ thống RADIX',
            text: `Kỹ thuật viên ${orderData.selectedTechnicianName} đã tiếp nhận đơn yêu cầu. Vui lòng trao đổi trực tiếp tại đây!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]
      }));
    }

    if (isBackendOnline && localStorage.getItem('radix_access_token')) {
      const coords =
        orderData.latitude && orderData.longitude
          ? { lat: orderData.latitude, lng: orderData.longitude }
          : resolveDaNangCoords(newOrder.customerAddress);
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        String(orderData.selectedTechnicianId || '')
      );
      backendApi
        .createOrder({
          category_code: orderData.categoryCode,
          technician_id: isUuid ? orderData.selectedTechnicianId : undefined,
          service_title: newOrder.serviceTitle,
          description: orderData.description,
          customer_address: newOrder.customerAddress,
          latitude: coords.lat,
          longitude: coords.lng,
          urgency: newOrder.urgency,
          scheduled_time: newOrder.scheduledTime,
          payment_method: newOrder.paymentMethod,
        })
        .then((createdApi) => {
          if (createdApi?.id) {
            const mapped = mapOrderFromApi(createdApi);
            if (newOrder.technicianAvatar) {
              mapped.technicianAvatar = newOrder.technicianAvatar;
            }
            setOrders((prev) =>
              prev.map((o) => (o.id === newId ? mapped : o))
            );
            setChats((prev) => {
              if (!prev[newId]) return prev;
              const next = { ...prev, [mapped.id]: prev[newId] };
              delete next[newId];
              return next;
            });
          }
        })
        .catch(() => {});
    }

    return newOrder;
  };

  // --- Kiểm tra khách hàng đã có đơn Cấp tốc đang chạy cùng hạng mục chưa (chuẩn Grab / Xanh SM) ---
  const findActiveImmediateOrder = (customerId, customerName, categoryCode) => {
    if (!categoryCode) return null;
    return (
      orders.find(
        (ord) =>
          ['pending', 'accepted', 'in_progress', 'completed'].includes(ord.status) &&
          ord.urgency !== 'scheduled' &&
          ord.categoryCode === categoryCode &&
          (String(ord.customerId) === String(customerId) ||
            (customerName && ord.customerName === customerName))
      ) || null
    );
  };

  // --- Gọi thợ tự động kiểu Grab (1 chạm: Quét Radar -> Ghép thợ #1 -> Tạo đơn nhận ngay) ---
  const autoDispatchOrder = async (orderData) => {
    const coords =
      orderData.latitude && orderData.longitude
        ? { lat: Number(orderData.latitude), lng: Number(orderData.longitude) }
        : resolveDaNangCoords(orderData.customerAddress);
    const serviceTitle =
      orderData.serviceTitle || `Gọi thợ nhanh: ${orderData.categoryName}`;
    const description =
      orderData.description ||
      'Khách hàng gọi thợ nhanh qua chế độ điều phối tự động (Auto-Dispatch).';
    const scheduledTime =
      orderData.scheduledTime || 'Cấp tốc 15-30 phút';

    // 1. Ưu tiên gọi API PostGIS + MCDM thật trên Backend khi đã đăng nhập JWT
    if (isBackendOnline && localStorage.getItem('radix_access_token')) {
      try {
        const res = await backendApi.autoDispatchOrder({
          category_code: orderData.categoryCode,
          latitude: coords.lat,
          longitude: coords.lng,
          customer_address: orderData.customerAddress,
          service_title: serviceTitle,
          description,
          urgency: orderData.urgency || 'immediate',
          scheduled_time: scheduledTime,
          payment_method: orderData.paymentMethod || 'cash',
        });

        if (res?.order) {
          const mappedTech = res.matched_technician
            ? mapTechnicianFromApi(res.matched_technician)
            : null;
          const mappedOrder = mapOrderFromApi(res.order);
          if (mappedTech?.avatar) {
            mappedOrder.technicianAvatar = mappedTech.avatar;
          }

          setOrders((prev) => [mappedOrder, ...prev]);

          if (mappedTech) {
            const eta = Math.max(8, Math.round((mappedTech.distanceKm || 1.2) * 6));
            setChats((prev) => ({
              ...prev,
              [mappedOrder.id]: [
                {
                  id: 'msg-' + Date.now(),
                  senderId: 'system',
                  senderName: 'Hệ thống RADIX',
                  text: `Đã ghép tự động kỹ thuật viên ${mappedTech.fullName} (Điểm phù hợp ${mappedTech.matchingScore}/100 · Cách ${mappedTech.distanceKm} km, dự kiến có mặt sau ~${eta} phút).`,
                  timestamp: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                },
              ],
            }));
          }

          return { order: mappedOrder, technician: mappedTech };
        }
      } catch {
        /* fallback sang tính toán điều phối tức thì phía client */
      }
    }

    // 2. Chế độ Hybrid / Demo không cần JWT: Chấm điểm MCDM và chọn thợ #1 đang rảnh
    let ranked = [];
    if (isBackendOnline) {
      try {
        const rec = await backendApi.recommendTechnicians({
          category_code: orderData.categoryCode,
          latitude: coords.lat,
          longitude: coords.lng,
        });
        if (Array.isArray(rec?.results)) {
          ranked = rec.results.map(mapTechnicianFromApi);
        }
      } catch {
        /* fallback local */
      }
    }

    if (ranked.length === 0) {
      ranked = matchTechniciansForCategory(
        technicians,
        orderData.categoryCode,
        algorithmWeights,
        orderData.customerAddress,
        coords
      );
    }

    const chosen = ranked.find((t) => t.isAvailable) || ranked[0] || null;
    const newId = `ORD-2026-${String(orders.length + 1).padStart(3, '0')}`;
    const newNumber = `RDX-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = {
      id: newId,
      orderNumber: newNumber,
      customerId: orderData.customerId || 'usr-client-1',
      customerName: orderData.customerName || 'Khách hàng',
      customerPhone: orderData.customerPhone || '0912 345 678',
      customerAddress:
        orderData.customerAddress || 'Quận Hải Châu, TP. Đà Nẵng',
      categoryCode: orderData.categoryCode,
      categoryName: orderData.categoryName,
      serviceTitle,
      description,
      urgency: orderData.urgency || 'immediate',
      scheduledTime,
      estimatedPrice: orderData.estimatedPrice || '150.000 đ - 450.000 đ',
      finalPrice: null,
      paymentMethod: orderData.paymentMethod || 'cash',
      paymentStatus: 'unpaid',
      paymentReference: '',
      paidAt: null,
      latitude: coords.lat,
      longitude: coords.lng,
      technicianId: chosen?.id || null,
      technicianName: chosen?.fullName || null,
      technicianPhone: chosen?.phone || null,
      technicianAvatar: chosen?.avatar || null,
      status: chosen ? 'accepted' : 'pending',
      createdAt: new Date().toISOString(),
      acceptedAt: chosen ? new Date().toISOString() : null,
      startedAt: null,
      completedAt: null,
      rating: null,
      reviewComment: '',
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (chosen) {
      const eta = Math.max(8, Math.round((chosen.distanceKm || 1.2) * 6));
      setChats((prev) => ({
        ...prev,
        [newId]: [
          {
            id: 'msg-' + Date.now(),
            senderId: 'system',
            senderName: 'Hệ thống RADIX',
            text: `Đã ghép tự động kỹ thuật viên ${chosen.fullName} (Điểm phù hợp ${chosen.matchingScore}/100 · Cách ${chosen.distanceKm} km, dự kiến có mặt sau ~${eta} phút).`,
            timestamp: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ],
      }));
    }

    return { order: newOrder, technician: chosen };
  };

  // Helper gọi Backend an toàn khi đã đăng nhập JWT
  const callBackend = (fn) => {
    if (isBackendOnline && localStorage.getItem('radix_access_token')) {
      Promise.resolve(fn()).catch(() => {});
    }
  };

  // --- Thợ chấp nhận đơn (Chống trùng khung giờ < 2 tiếng; Cấp tốc tối đa 1 ca; Hẹn giờ khác giờ vẫn nhận được) ---
  const acceptOrder = (orderId, technician) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    const myActiveOrders = orders.filter(
      (ord) =>
        ord.id !== orderId &&
        ['accepted', 'in_progress'].includes(ord.status) &&
        (ord.technicianId === technician.id ||
          (technician.userId && ord.technicianId === technician.userId))
    );

    const check = evaluateOrderAcceptConflict(targetOrder, myActiveOrders);
    if (!check.allowed) {
      return { success: false, error: check.reason };
    }

    setOrders(prev => prev.map(ord => {
      if (ord.id === orderId) {
        return {
          ...ord,
          status: 'accepted',
          technicianId: technician.id,
          technicianName: technician.fullName,
          technicianPhone: technician.phone,
          technicianAvatar: technician.avatar,
          acceptedAt: new Date().toISOString()
        };
      }
      return ord;
    }));

    // Tự động khóa trạng thái rảnh tức thì khi nhận đơn Cấp tốc (đơn Hẹn giờ tương lai vẫn giữ trạng thái hiện tại)
    if (technician?.id && targetOrder?.urgency !== 'scheduled') {
      setTechnicians((prev) =>
        prev.map((t) =>
          t.id === technician.id || (technician.userId && t.userId === technician.userId)
            ? { ...t, isAvailable: false }
            : t
        )
      );
    }

    setChats(prev => ({
      ...prev,
      [orderId]: prev[orderId] || [
        {
          id: 'msg-' + Date.now(),
          senderId: 'system',
          senderName: 'Hệ thống RADIX',
          text: `Thợ ${technician.fullName} đã nhận đơn và chuẩn bị di chuyển tới địa chỉ của bạn.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    }));

    callBackend(() => backendApi.acceptOrder(orderId));
    return { success: true };
  };

  // --- Thợ từ chối / bỏ qua đơn đề xuất (tác động trực tiếp Tỷ lệ nhận việc w3) ---
  const declineOrder = (orderId, techId) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        const declinedList = Array.from(
          new Set([...(ord.declinedByTechIds || []), techId])
        );
        if (ord.technicianId === techId && ord.status === 'accepted') {
          return {
            ...ord,
            status: 'pending',
            technicianId: null,
            technicianName: null,
            technicianPhone: null,
            technicianAvatar: null,
            acceptedAt: null,
            declinedByTechIds: declinedList,
          };
        }
        return { ...ord, declinedByTechIds: declinedList };
      })
    );

    if (techId) {
      setTechnicians((prev) =>
        prev.map((t) =>
          t.id === techId
            ? {
                ...t,
                acceptanceRate: Math.max(
                  0,
                  Math.round(((t.acceptanceRate ?? 100) - 2) * 10) / 10
                ),
              }
            : t
        )
      );
    }

    callBackend(() => backendApi.declineOrder(orderId));
  };

  // --- Thợ bắt đầu thực hiện đơn (Chỉ 1 ca in_progress tại một thời điểm & tự chuyển sang Đang bận) ---
  const startOrder = (orderId) => {
    const target = orders.find((o) => o.id === orderId);
    const techId = target?.technicianId;
    if (techId) {
      const otherRunning = orders.find(
        (o) =>
          o.id !== orderId &&
          o.status === 'in_progress' &&
          o.technicianId === techId
      );
      if (otherRunning) {
        return {
          success: false,
          error: `Bạn đang thi công đơn #${otherRunning.orderNumber}. Vui lòng báo hoàn thành đơn hiện tại trước khi bắt đầu ca khác.`,
        };
      }
    }

    let targetTechId = null;
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          targetTechId = ord.technicianId;
          return {
            ...ord,
            status: 'in_progress',
            startedAt: new Date().toISOString(),
          };
        }
        return ord;
      })
    );
    if (targetTechId) {
      setTechnicians((prev) =>
        prev.map((t) =>
          t.id === targetTechId ? { ...t, isAvailable: false } : t
        )
      );
    }
    callBackend(() => backendApi.startOrder(orderId));
    return { success: true };
  };

  // --- Thợ hoàn thành công việc (kèm giải trình nếu vượt giá & tự mở lại trạng thái Rảnh) ---
  const completeOrder = async (orderId, finalPrice, priceNote = '') => {
    const cleanPrice = Math.max(0, Math.round(Number(finalPrice) || 250000));
    const cleanNote = (priceNote || '').trim();
    const targetOrder = orders.find((o) => o.id === orderId);
    const techId = targetOrder?.technicianId;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      String(orderId || '')
    );

    if (isBackendOnline && localStorage.getItem('radix_access_token') && isUuid) {
      try {
        const updatedApi = await backendApi.completeOrder(
          orderId,
          cleanPrice,
          cleanNote
        );
        if (updatedApi?.id) {
          const mapped = mapOrderFromApi(updatedApi);
          setOrders((prev) =>
            prev.map((ord) =>
              ord.id === orderId
                ? { ...ord, ...mapped, technicianAvatar: ord.technicianAvatar || mapped.technicianAvatar }
                : ord
            )
          );
          if (techId) {
            setTechnicians((prev) =>
              prev.map((t) => (t.id === techId ? { ...t, isAvailable: true } : t))
            );
          }
          return { success: true };
        }
      } catch (err) {
        const errData = err?.response?.data;
        if (errData) {
          const firstMsg = Object.values(errData).flat()[0];
          if (typeof firstMsg === 'string') {
            return { success: false, error: firstMsg };
          }
        }
      }
    }

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status: 'completed',
            finalPrice: cleanPrice,
            priceNote: cleanNote,
            completedAt: new Date().toISOString(),
          };
        }
        return ord;
      })
    );

    if (techId) {
      const otherActive = orders.some(
        (o) => o.id !== orderId && o.technicianId === techId && o.status === 'in_progress'
      );
      if (!otherActive) {
        setTechnicians((prev) =>
          prev.map((t) => (t.id === techId ? { ...t, isAvailable: true } : t))
        );
      }
    }

    return { success: true };
  };

  // --- Đổi nhanh phương thức thanh toán trước hoặc trong lúc nghiệm thu ---
  const updateOrderPaymentMethod = (orderId, paymentMethod) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId ? { ...ord, paymentMethod } : ord
      )
    );
  };

  // --- Khách hàng thanh toán (Tiền mặt / VietQR), xác nhận hoàn tất (BH 30 ngày) & Tùy chọn đánh giá ---
  const confirmAndReviewOrder = (
    orderId,
    rating,
    comment,
    skipReview = false,
    paymentOptions = {}
  ) => {
    // Tính toán đầy đủ dữ liệu TRƯỚC khi gọi setOrders để tránh lỗi React 18 batching
    const targetOrder = orders.find((o) => o.id === orderId);
    const techIdToUpdate = targetOrder?.technicianId || null;
    const custName = targetOrder?.customerName || 'Khách hàng';
    const techName = targetOrder?.technicianName || 'Kỹ thuật viên';
    const resolvedMethod =
      paymentOptions.paymentMethod || targetOrder?.paymentMethod || 'cash';
    const prefix = resolvedMethod === 'bank_transfer' ? 'VQR' : 'TM';
    const resolvedRef =
      (paymentOptions.paymentReference || '').trim() ||
      targetOrder?.paymentReference ||
      `${prefix}-${targetOrder?.orderNumber || 'ORDER'}`;

    const nowIso = new Date().toISOString();
    const expDate = new Date();
    expDate.setDate(expDate.getDate() + 30);

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          status: 'finished',
          paymentMethod: resolvedMethod,
          paymentStatus: 'paid',
          paymentReference: resolvedRef,
          paidAt: ord.paidAt || nowIso,
          warrantyCode: ord.warrantyCode || `RD-BH-${ord.orderNumber}`,
          warrantyExpiresAt: ord.warrantyExpiresAt || expDate.toISOString(),
          rating: skipReview ? ord.rating : rating ?? ord.rating,
          reviewComment: skipReview ? ord.reviewComment : comment || ord.reviewComment,
        };
      })
    );

    const tempRevId = 'rev-' + Date.now();
    if (!skipReview && rating) {
      const newRev = {
        id: tempRevId,
        orderId: targetOrder?.orderNumber || orderId,
        customerName: custName,
        technicianId: techIdToUpdate,
        technicianName: techName,
        rating,
        comment:
          comment ||
          'Kỹ thuật viên xử lý đúng kỹ thuật, đúng hẹn và dọn dẹp gọn gàng.',
        createdAt: nowIso,
        status: 'visible',
      };
      setReviews((prev) => [newRev, ...prev]);
    }

    if (techIdToUpdate) {
      setTechnicians((prev) =>
        prev.map((t) => {
          if (t.id === techIdToUpdate) {
            if (skipReview || !rating) {
              return { ...t, completedJobs: t.completedJobs + 1 };
            }
            const newCount = t.reviewsCount + 1;
            const newRating =
              Math.round(((t.rating * t.reviewsCount + rating) / newCount) * 100) /
              100;
            return {
              ...t,
              rating: newRating,
              reviewsCount: newCount,
              completedJobs: t.completedJobs + 1,
            };
          }
          return t;
        })
      );
    }

    callBackend(async () => {
      try {
        await backendApi.confirmOrder(orderId, {
          payment_method: resolvedMethod,
          payment_reference: resolvedRef,
        });
      } catch {
        /* nếu đơn đã confirm trước đó (khách vào đánh giá bổ sung sau) */
      }
      if (!skipReview && rating) {
        const createdRev = await backendApi.createReview({
          order: orderId,
          rating,
          comment:
            comment ||
            'Kỹ thuật viên xử lý đúng kỹ thuật, đúng hẹn và dọn dẹp gọn gàng.',
        });
        if (createdRev?.id) {
          setReviews((prev) =>
            prev.map((r) => (r.id === tempRevId ? { ...r, id: createdRev.id } : r))
          );
        }
      }
    });
  };

  // --- Hủy đơn kèm lý do bắt buộc ---
  const cancelOrder = (orderId, cancelReason = '') => {
    const cleanReason = cancelReason.trim();
    const cancelledAt = new Date().toISOString();
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status: 'cancelled',
              cancelReason: cleanReason,
              cancelledAt,
            }
          : ord
      )
    );

    if (cleanReason) {
      setChats((prev) => ({
        ...prev,
        [orderId]: [
          ...(prev[orderId] || []),
          {
            id: 'msg-' + Date.now(),
            senderId: 'system',
            senderName: 'Hệ thống RADIX',
            text: `Khách hàng đã hủy đơn hàng. Lý do: ${cleanReason}`,
            timestamp: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ],
      }));
    }

    callBackend(() => backendApi.cancelOrder(orderId, cleanReason));
  };

  // --- Bật / Tắt trạng thái rảnh của thợ ---
  const toggleTechnicianAvailability = (techId) => {
    setTechnicians(prev => prev.map(t => t.id === techId ? { ...t, isAvailable: !t.isAvailable } : t));
    callBackend(() => backendApi.toggleAvailability());
  };

  // --- Gửi tin nhắn chat (hỗ trợ cả văn bản và ảnh hiện trường thật) ---
  const sendMessage = (orderId, text, senderId, senderName, imageUrl = '') => {
    const cleanText = (text || '').trim();
    const cleanImage = (imageUrl || '').trim();
    if (!cleanText && !cleanImage) return;
    const newMsg = {
      id: 'msg-' + Date.now(),
      senderId,
      senderName,
      text: cleanText,
      imageUrl: cleanImage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChats(prev => ({
      ...prev,
      [orderId]: [...(prev[orderId] || []), newMsg]
    }));
    callBackend(() => backendApi.sendMessage(orderId, cleanText, cleanImage));
  };

  // --- Tải lịch sử tin nhắn từ Backend cho đơn hàng ---
  const loadOrderMessages = async (orderId) => {
    if (!isBackendOnline || !localStorage.getItem('radix_access_token')) return;
    try {
      const apiMsgs = await backendApi.getMessages(orderId);
      if (Array.isArray(apiMsgs)) {
        const mapped = apiMsgs.map((m) => ({
          id: m.id,
          senderId: m.is_system ? 'system' : m.sender_id,
          senderName: m.sender_name,
          text: m.text || '',
          imageUrl: m.image_url || '',
          timestamp: new Date(m.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        }));
        setChats((prev) => ({ ...prev, [orderId]: mapped }));
      }
    } catch {
      /* giữ nguyên local chat nếu đơn là mock */
    }
  };

  // --- Quản trị viên duyệt hồ sơ thợ (hỗ trợ cấp xác nhận đối chiếu tại trạm nếu thợ mới đăng ký) ---
  const approveTechnician = (techId, customCertificates = null) => {
    const targetTech = technicians.find((t) => t.id === techId);
    const baseList =
      Array.isArray(customCertificates) && customCertificates.length > 0
        ? customCertificates
        : targetTech?.certificates || [];
    const verifiedCerts = normalizeCertificatesList(baseList).map((c) => ({
      ...c,
      verified: true,
    }));

    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === techId
          ? {
              ...t,
              approvalStatus: 'approved',
              rejectionReason: '',
              certificates: verifiedCerts,
            }
          : t
      )
    );
    callBackend(() => backendApi.approveTechnician(techId, verifiedCerts));
  };

  // --- Quản trị viên tích xác minh từng giấy tờ / chứng chỉ lẻ ---
  const toggleVerifyTechnicianCert = (techId, certId) => {
    setTechnicians((prev) =>
      prev.map((t) => {
        if (t.id !== techId) return t;
        const nextCerts = normalizeCertificatesList(t.certificates).map((c) =>
          c.id === certId ? { ...c, verified: !c.verified } : c
        );
        return { ...t, certificates: nextCerts };
      })
    );
  };

  // --- Quản trị viên từ chối hồ sơ thợ (có lý do) ---
  const rejectTechnician = (techId, reason) => {
    setTechnicians(prev => prev.map(t => t.id === techId ? { ...t, approvalStatus: 'rejected', rejectionReason: reason } : t));
    callBackend(() => backendApi.rejectTechnician(techId, reason));
  };

  // --- Quản trị viên cấu hình trọng số thuật toán Matching ---
  const updateAlgorithmWeights = (categoryCode, newWeights) => {
    setAlgorithmWeights(prev => ({
      ...prev,
      [categoryCode]: newWeights
    }));
    callBackend(() => backendApi.updateWeights(categoryCode, newWeights));
  };

  // --- Quản trị viên Khóa / Mở khóa người dùng ---
  const toggleUserStatus = (userId) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, status: u.status === 'active' ? 'locked' : 'active' };
      }
      return u;
    }));
    callBackend(() => backendApi.toggleUserActive(userId));
  };

  // --- Quản trị viên CRUD Danh mục dịch vụ ---
  const addCategory = (newCat) => {
    setCategories(prev => [...prev, { ...newCat, id: 'cat-' + Date.now() }]);
    callBackend(() =>
      backendApi.createCategory({
        code: newCat.code,
        name: newCat.name,
        icon: newCat.icon,
        description: newCat.shortDesc,
        min_price: newCat.minPrice,
        max_price: newCat.maxPrice,
        unit: newCat.unit,
        popular_services: newCat.popularServices,
      })
    );
  };

  const updateCategory = (catId, updatedData) => {
    const existing = categories.find(c => c.id === catId);
    setCategories(prev => prev.map(c => c.id === catId ? { ...c, ...updatedData } : c));
    if (existing?.code) {
      callBackend(() =>
        backendApi.updateCategory(existing.code, {
          name: updatedData.name,
          description: updatedData.shortDesc,
          min_price: updatedData.minPrice,
          max_price: updatedData.maxPrice,
          unit: updatedData.unit,
          popular_services: updatedData.popularServices,
        })
      );
    }
  };

  const deleteCategory = (catId) => {
    const existing = categories.find(c => c.id === catId);
    setCategories(prev => prev.filter(c => c.id !== catId));
    if (existing?.code) {
      callBackend(() => backendApi.deleteCategory(existing.code));
    }
  };

  // --- Quản trị viên giải quyết khiếu nại tranh chấp ---
  const resolveDispute = (disputeId, resolutionNote) => {
    setDisputes(prev => prev.map(d => d.id === disputeId ? { ...d, status: 'resolved', resolutionNote } : d));
    callBackend(() => backendApi.resolveDispute(disputeId, resolutionNote));
  };

  // --- Khách hàng gửi khiếu nại / báo cáo sự cố đơn hàng ---
  const createDispute = ({
    orderId,
    orderNumber,
    customerName,
    technicianName,
    categoryName,
    issueType,
    description,
  }) => {
    const newCode = `DSP-${String(disputes.length + 1).padStart(3, '0')}`;
    const newDispute = {
      id: newCode,
      orderId: orderNumber || orderId,
      customerName: customerName || 'Khách hàng',
      technicianName: technicianName || 'Kỹ thuật viên',
      categoryName: categoryName || 'Dịch vụ sửa chữa',
      issueType,
      description,
      status: 'in_review',
      resolutionNote: '',
      createdAt: new Date().toISOString(),
    };
    setDisputes((prev) => [newDispute, ...prev]);

    callBackend(async () => {
      const created = await backendApi.createDispute({
        order: orderId,
        issue_type: issueType,
        description,
      });
      if (created?.id) {
        setDisputes((prev) =>
          prev.map((d) => (d.id === newCode ? mapDisputeFromApi(created) : d))
        );
      }
    });
    return newDispute;
  };

  // --- Kỹ thuật viên đăng ký / cập nhật hồ sơ chuyên môn ---
  const upsertWorkerProfile = (profileData) => {
    const coords =
      profileData.lat && profileData.lng
        ? { lat: Number(profileData.lat), lng: Number(profileData.lng) }
        : resolveDaNangCoords(profileData.address);
    setTechnicians((prev) => {
      const idx = prev.findIndex(
        (t) =>
          t.id === profileData.id ||
          (profileData.userId && t.userId === profileData.userId)
      );
      if (idx >= 0) {
        const existing = prev[idx];
        const nextStatus =
          existing.approvalStatus === 'rejected'
            ? 'pending'
            : profileData.approvalStatus || existing.approvalStatus;
        const updated = {
          ...existing,
          ...profileData,
          lat: coords.lat,
          lng: coords.lng,
          approvalStatus: nextStatus,
          rejectionReason:
            nextStatus === 'pending' ? '' : existing.rejectionReason,
        };
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }

      const created = {
        id: profileData.id || profileData.userId || 'tech-' + Date.now(),
        userId: profileData.userId || 'usr-tech-' + Date.now(),
        fullName: profileData.fullName || 'Kỹ thuật viên mới',
        specialty: profileData.specialty || 'Kỹ thuật viên sửa chữa dân dụng',
        categoryCodes: profileData.categoryCodes || ['electric'],
        experienceYears: Number(profileData.experienceYears) || 1,
        phone: profileData.phone || '0905 123 456',
        address: profileData.address || 'Quận Hải Châu, TP. Đà Nẵng',
        lat: coords.lat,
        lng: coords.lng,
        distanceKm: 1.5,
        rating: 5.0,
        reviewsCount: 0,
        acceptanceRate: 100,
        isAvailable: true,
        approvalStatus: profileData.approvalStatus || 'pending',
        rejectionReason: '',
        completedJobs: 0,
        estimatedEarnings: 0,
        avatar: resolveAvatarSrc(profileData.avatar),
        certificates: profileData.certificates || [],
        operatingAreas: profileData.operatingAreas || ['Hải Châu'],
      };
      return [created, ...prev];
    });

    callBackend(() =>
      backendApi.updateWorkerProfile({
        specialty: profileData.specialty,
        category_codes: profileData.categoryCodes,
        experience_years: Number(profileData.experienceYears) || 1,
        address: profileData.address,
        latitude: coords.lat,
        longitude: coords.lng,
        operating_areas: profileData.operatingAreas,
        certificates: profileData.certificates,
      })
    );
  };

  // --- Đồng bộ tài khoản mới đăng ký vào danh sách User của Admin ---
  const registerUserInAdminList = (userObj) => {
    if (!userObj?.email) return;
    setUsersList((prev) => {
      if (prev.some((u) => u.email === userObj.email)) return prev;
      return [{ ...userObj, status: 'active' }, ...prev];
    });
  };

  // --- Quản trị viên Ẩn / Mở đánh giá ---
  const toggleReviewVisibility = (reviewId) => {
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, status: r.status === 'visible' ? 'hidden' : 'visible' } : r));
    callBackend(() => backendApi.moderateReview(reviewId));
  };

  const deleteReview = (reviewId) => {
    setReviews(prev => prev.filter(r => r.id !== reviewId));
    callBackend(() => backendApi.deleteReview(reviewId));
  };

  // --- Lưu / Bỏ lưu thợ yêu thích (cô lập riêng cho từng tài khoản khách hàng) ---
  const toggleFavoriteTech = (techId) => {
    const uid = getStoredActiveUserId();
    if (!uid || uid === 'guest') return;
    setActiveFavUserId(uid);
    setFavoritesByUser((prev) => {
      const currentList = prev[uid] || [];
      const nextList = currentList.includes(techId)
        ? currentList.filter((id) => id !== techId)
        : [...currentList, techId];
      return { ...prev, [uid]: nextList };
    });
    callBackend(() => backendApi.toggleFavorite(techId));
  };

  const isFavoriteTech = (techId) => favoriteTechIds.includes(techId);

  // --- Hệ thống thông báo tin nhắn chưa đọc (Thợ <-> Khách) ---
  const getCurrentAuthInfo = useCallback(() => {
    try {
      const u = JSON.parse(localStorage.getItem('radix_auth_user') || 'null');
      const r = localStorage.getItem('radix_auth_role') || u?.role || 'guest';
      return { user: u, role: r, uid: u?.id ? String(u.id) : activeFavUserId || 'guest' };
    } catch {
      return { user: null, role: 'guest', uid: 'guest' };
    }
  }, [activeFavUserId]);

  const getPeerMessagesForOrder = useCallback(
    (orderId) => {
      const { user, role, uid } = getCurrentAuthInfo();
      if (!user || role === 'guest') return [];
      const msgs = chats[orderId] || [];
      const myTech =
        role === 'technician'
          ? technicians.find(
              (t) => String(t.id) === uid || (t.userId && String(t.userId) === uid)
            )
          : null;
      const myIds = new Set(
        [
          uid,
          role === 'technician' ? 'usr-tech-1' : 'usr-client-1',
          myTech?.id ? String(myTech.id) : null,
          myTech?.userId ? String(myTech.userId) : null,
        ].filter(Boolean)
      );
      return msgs.filter(
        (m) => m.senderId !== 'system' && !myIds.has(String(m.senderId))
      );
    },
    [chats, technicians, getCurrentAuthInfo]
  );

  const markChatAsRead = useCallback(
    (orderId) => {
      if (!orderId) return;
      const { uid } = getCurrentAuthInfo();
      if (!uid || uid === 'guest') return;
      const peerCount = getPeerMessagesForOrder(orderId).length;
      setChatReadByUser((prev) => {
        const userMap = prev[uid] || {};
        if ((userMap[orderId] || 0) >= peerCount) return prev;
        return {
          ...prev,
          [uid]: {
            ...userMap,
            [orderId]: peerCount,
          },
        };
      });
      setLatestIncomingChatToast((prev) =>
        prev && String(prev.orderId) === String(orderId) ? null : prev
      );
    },
    [getCurrentAuthInfo, getPeerMessagesForOrder]
  );

  const dismissIncomingChatToast = useCallback(() => {
    setLatestIncomingChatToast(null);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const unreadChatItems = useMemo(() => {
    const { user, role, uid } = getCurrentAuthInfo();
    if (!user || role === 'guest' || role === 'admin') return [];
    const userReadMap = chatReadByUser[uid] || {};

    const myTech =
      role === 'technician'
        ? technicians.find(
            (t) => String(t.id) === uid || (t.userId && String(t.userId) === uid)
          ) ||
          (user?.username === 'vantuan_tech'
            ? technicians.find((t) => t.id === 'tech-1')
            : null)
        : null;

    const relevantOrders = orders.filter((ord) => {
      if (role === 'customer') {
        return (
          String(ord.customerId) === uid ||
          (user.fullName && ord.customerName === user.fullName)
        );
      }
      if (role === 'technician') {
        return (
          String(ord.technicianId) === uid ||
          (myTech &&
            (String(ord.technicianId) === String(myTech.id) ||
              (myTech.userId && String(ord.technicianId) === String(myTech.userId))))
        );
      }
      return false;
    });

    const items = [];
    relevantOrders.forEach((ord) => {
      const peerMsgs = getPeerMessagesForOrder(ord.id);
      const seenCount = userReadMap[ord.id] || 0;
      const unreadCount = Math.max(0, peerMsgs.length - seenCount);
      if (unreadCount > 0) {
        const lastMsg = peerMsgs[peerMsgs.length - 1];
        items.push({
          orderId: ord.id,
          orderNumber: ord.orderNumber,
          serviceTitle: ord.serviceTitle,
          senderName: lastMsg.senderName || (role === 'customer' ? ord.technicianName : ord.customerName) || 'Đối tác',
          text: lastMsg.text || '',
          imageUrl: lastMsg.imageUrl || '',
          timestamp: lastMsg.timestamp || '',
          unreadCount,
        });
      }
    });
    return items;
  }, [orders, chats, chatReadByUser, technicians, getCurrentAuthInfo, getPeerMessagesForOrder]);

  const getUnreadChatCount = useCallback(
    (orderId) => {
      const found = unreadChatItems.find((i) => String(i.orderId) === String(orderId));
      return found ? found.unreadCount : 0;
    },
    [unreadChatItems]
  );

  const totalUnreadChatCount = useMemo(
    () => unreadChatItems.reduce((sum, item) => sum + item.unreadCount, 0),
    [unreadChatItems]
  );

  // Tự động bật Toast nổi góc màn hình khi có tin nhắn MỚI từ đối phương lúc khung chat đang đóng
  const seededToastUserRef = useRef('');
  useEffect(() => {
    const { user, role, uid } = getCurrentAuthInfo();
    if (!user || role === 'guest' || role === 'admin') {
      prevPeerMsgCountRef.current = {};
      seededToastUserRef.current = '';
      return;
    }

    const isFirstSeedForUser = seededToastUserRef.current !== uid;
    const nextCounts = { ...prevPeerMsgCountRef.current };

    unreadChatItems.forEach((item) => {
      const key = `${uid}:${item.orderId}`;
      const peerTotal = getPeerMessagesForOrder(item.orderId).length;
      const prevTotal = prevPeerMsgCountRef.current[key] ?? 0;

      if (
        !isFirstSeedForUser &&
        peerTotal > prevTotal &&
        String(activeChatOrderIdRef.current) !== String(item.orderId)
      ) {
        setLatestIncomingChatToast({
          ...item,
          role,
          receivedAt: Date.now(),
        });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
          setLatestIncomingChatToast(null);
        }, 8500);
      }
      nextCounts[key] = peerTotal;
    });

    prevPeerMsgCountRef.current = nextCounts;
    seededToastUserRef.current = uid;
  }, [unreadChatItems, getCurrentAuthInfo, getPeerMessagesForOrder]);

  // Đồng bộ tin nhắn ngầm mỗi 4 giây cho các đơn đang hoạt động (nhận thông báo ngay cả khi đóng modal Chat)
  useEffect(() => {
    if (!isBackendOnline || !localStorage.getItem('radix_access_token')) return;
    const { user, role, uid } = getCurrentAuthInfo();
    if (!user || role === 'guest' || role === 'admin') return;

    const myTech =
      role === 'technician'
        ? technicians.find(
            (t) => String(t.id) === uid || (t.userId && String(t.userId) === uid)
          )
        : null;

    const activeRelevantIds = orders
      .filter((ord) => {
        if (!['accepted', 'in_progress', 'completed'].includes(ord.status)) return false;
        if (role === 'customer') {
          return String(ord.customerId) === uid || ord.customerName === user.fullName;
        }
        return (
          String(ord.technicianId) === uid ||
          (myTech &&
            (String(ord.technicianId) === String(myTech.id) ||
              (myTech.userId && String(ord.technicianId) === String(myTech.userId))))
        );
      })
      .slice(0, 5)
      .map((o) => o.id);

    if (activeRelevantIds.length === 0) return;

    const pollAll = () => {
      activeRelevantIds.forEach((id) => {
        loadOrderMessages(id);
      });
    };
    pollAll();
    const timer = setInterval(pollAll, 4000);
    return () => clearInterval(timer);
  }, [isBackendOnline, orders.length, activeFavUserId]);

  return (
    <AppContext.Provider value={{
      isBackendOnline,
      refreshBackendData,
      categories,
      technicians,
      orders,
      chats,
      algorithmWeights,
      disputes,
      reviews,
      usersList,
      favoriteTechIds,
      createOrder,
      autoDispatchOrder,
      findActiveImmediateOrder,
      acceptOrder,
      declineOrder,
      startOrder,
      completeOrder,
      updateOrderPaymentMethod,
      confirmAndReviewOrder,
      cancelOrder,
      toggleTechnicianAvailability,
      sendMessage,
      loadOrderMessages,
      activeChatOrderId,
      setActiveChatOrderId,
      markChatAsRead,
      getUnreadChatCount,
      unreadChatItems,
      totalUnreadChatCount,
      latestIncomingChatToast,
      dismissIncomingChatToast,
      approveTechnician,
      toggleVerifyTechnicianCert,
      rejectTechnician,
      updateAlgorithmWeights,
      toggleUserStatus,
      addCategory,
      updateCategory,
      deleteCategory,
      resolveDispute,
      createDispute,
      upsertWorkerProfile,
      registerUserInAdminList,
      toggleReviewVisibility,
      deleteReview,
      toggleFavoriteTech,
      isFavoriteTech
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
