import { createContext, useContext, useState, useEffect } from 'react';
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

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // 1. Categories
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('radix_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  // 2. Technicians
  const [technicians, setTechnicians] = useState(() => {
    const saved = localStorage.getItem('radix_technicians_dn');
    return saved ? JSON.parse(saved) : INITIAL_TECHNICIANS;
  });

  // 3. Orders
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('radix_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  // 4. Chats (Key: orderId)
  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem('radix_chats');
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
    const saved = localStorage.getItem('radix_users_list');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  // 9. Favorite Technicians (Lưu thợ yêu thích)
  const [favoriteTechIds, setFavoriteTechIds] = useState(() => {
    const saved = localStorage.getItem('radix_favorite_techs');
    return saved ? JSON.parse(saved) : ['tech-1'];
  });

  // Đồng bộ LocalStorage
  useEffect(() => { localStorage.setItem('radix_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('radix_technicians_dn', JSON.stringify(technicians)); }, [technicians]);
  useEffect(() => { localStorage.setItem('radix_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('radix_chats', JSON.stringify(chats)); }, [chats]);
  useEffect(() => { localStorage.setItem('radix_algorithm_weights', JSON.stringify(algorithmWeights)); }, [algorithmWeights]);
  useEffect(() => { localStorage.setItem('radix_disputes', JSON.stringify(disputes)); }, [disputes]);
  useEffect(() => { localStorage.setItem('radix_reviews', JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { localStorage.setItem('radix_users_list', JSON.stringify(usersList)); }, [usersList]);
  useEffect(() => { localStorage.setItem('radix_favorite_techs', JSON.stringify(favoriteTechIds)); }, [favoriteTechIds]);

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
      customerAddress: orderData.customerAddress || 'TP. Hồ Chí Minh',
      categoryCode: orderData.categoryCode,
      categoryName: orderData.categoryName,
      serviceTitle: orderData.serviceTitle || `Yêu cầu dịch vụ ${orderData.categoryName}`,
      description: orderData.description,
      urgency: orderData.urgency || 'immediate',
      scheduledTime: orderData.scheduledTime || 'Cấp tốc 15-30 phút',
      estimatedPrice: orderData.estimatedPrice || '200.000 đ - 400.000 đ',
      finalPrice: null,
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

    return newOrder;
  };

  // --- Thợ chấp nhận đơn ---
  const acceptOrder = (orderId, technician) => {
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

    // Khởi tạo kênh chat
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
  };

  // --- Thợ bắt đầu thực hiện đơn ---
  const startOrder = (orderId) => {
    setOrders(prev => prev.map(ord => {
      if (ord.id === orderId) {
        return {
          ...ord,
          status: 'in_progress',
          startedAt: new Date().toISOString()
        };
      }
      return ord;
    }));
  };

  // --- Thợ hoàn thành công việc (chờ khách xác nhận & thanh toán) ---
  const completeOrder = (orderId, finalPrice) => {
    setOrders(prev => prev.map(ord => {
      if (ord.id === orderId) {
        return {
          ...ord,
          status: 'completed',
          finalPrice: finalPrice || ord.finalPrice || 250000,
          completedAt: new Date().toISOString()
        };
      }
      return ord;
    }));
  };

  // --- Khách hàng xác nhận hoàn tất & Chấm điểm đánh giá ---
  const confirmAndReviewOrder = (orderId, rating, comment) => {
    let techIdToUpdate = null;

    setOrders(prev => prev.map(ord => {
      if (ord.id === orderId) {
        techIdToUpdate = ord.technicianId;
        return {
          ...ord,
          status: 'finished',
          rating: rating,
          reviewComment: comment
        };
      }
      return ord;
    }));

    // Thêm vào danh sách reviews
    const newRev = {
      id: 'rev-' + Date.now(),
      orderId: orderId,
      customerName: 'Phan Quốc Huy',
      technicianId: techIdToUpdate,
      technicianName: 'Kỹ thuật viên',
      rating: rating,
      comment: comment,
      createdAt: new Date().toISOString(),
      status: 'visible'
    };
    setReviews(prev => [newRev, ...prev]);

    // Cập nhật điểm uy tín thợ
    if (techIdToUpdate) {
      setTechnicians(prev => prev.map(t => {
        if (t.id === techIdToUpdate) {
          const newCount = t.reviewsCount + 1;
          const newRating = Math.round(((t.rating * t.reviewsCount + rating) / newCount) * 100) / 100;
          return {
            ...t,
            rating: newRating,
            reviewsCount: newCount,
            completedJobs: t.completedJobs + 1
          };
        }
        return t;
      }));
    }
  };

  // --- Hủy đơn ---
  const cancelOrder = (orderId) => {
    setOrders(prev => prev.map(ord => ord.id === orderId ? { ...ord, status: 'cancelled' } : ord));
  };

  // --- Bật / Tắt trạng thái rảnh của thợ ---
  const toggleTechnicianAvailability = (techId) => {
    setTechnicians(prev => prev.map(t => t.id === techId ? { ...t, isAvailable: !t.isAvailable } : t));
  };

  // --- Gửi tin nhắn chat ---
  const sendMessage = (orderId, text, senderId, senderName) => {
    if (!text || !text.trim()) return;
    const newMsg = {
      id: 'msg-' + Date.now(),
      senderId,
      senderName,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChats(prev => ({
      ...prev,
      [orderId]: [...(prev[orderId] || []), newMsg]
    }));
  };

  // --- Quản trị viên duyệt hồ sơ thợ ---
  const approveTechnician = (techId) => {
    setTechnicians(prev => prev.map(t => t.id === techId ? { ...t, approvalStatus: 'approved', rejectionReason: '' } : t));
  };

  // --- Quản trị viên từ chối hồ sơ thợ (có lý do) ---
  const rejectTechnician = (techId, reason) => {
    setTechnicians(prev => prev.map(t => t.id === techId ? { ...t, approvalStatus: 'rejected', rejectionReason: reason } : t));
  };

  // --- Quản trị viên cấu hình trọng số thuật toán Matching ---
  const updateAlgorithmWeights = (categoryCode, newWeights) => {
    setAlgorithmWeights(prev => ({
      ...prev,
      [categoryCode]: newWeights
    }));
  };

  // --- Quản trị viên Khóa / Mở khóa người dùng ---
  const toggleUserStatus = (userId) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, status: u.status === 'active' ? 'locked' : 'active' };
      }
      return u;
    }));
  };

  // --- Quản trị viên CRUD Danh mục dịch vụ ---
  const addCategory = (newCat) => {
    setCategories(prev => [...prev, { ...newCat, id: 'cat-' + Date.now() }]);
  };

  const updateCategory = (catId, updatedData) => {
    setCategories(prev => prev.map(c => c.id === catId ? { ...c, ...updatedData } : c));
  };

  const deleteCategory = (catId) => {
    setCategories(prev => prev.filter(c => c.id !== catId));
  };

  // --- Quản trị viên giải quyết khiếu nại tranh chấp ---
  const resolveDispute = (disputeId, resolutionNote) => {
    setDisputes(prev => prev.map(d => d.id === disputeId ? { ...d, status: 'resolved', resolutionNote } : d));
  };

  // --- Quản trị viên Ẩn / Mở đánh giá ---
  const toggleReviewVisibility = (reviewId) => {
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, status: r.status === 'visible' ? 'hidden' : 'visible' } : r));
  };

  const deleteReview = (reviewId) => {
    setReviews(prev => prev.filter(r => r.id !== reviewId));
  };

  // --- Lưu / Bỏ lưu thợ yêu thích ---
  const toggleFavoriteTech = (techId) => {
    setFavoriteTechIds(prev =>
      prev.includes(techId) ? prev.filter(id => id !== techId) : [...prev, techId]
    );
  };

  const isFavoriteTech = (techId) => favoriteTechIds.includes(techId);

  return (
    <AppContext.Provider value={{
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
      acceptOrder,
      startOrder,
      completeOrder,
      confirmAndReviewOrder,
      cancelOrder,
      toggleTechnicianAvailability,
      sendMessage,
      approveTechnician,
      rejectTechnician,
      updateAlgorithmWeights,
      toggleUserStatus,
      addCategory,
      updateCategory,
      deleteCategory,
      resolveDispute,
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
