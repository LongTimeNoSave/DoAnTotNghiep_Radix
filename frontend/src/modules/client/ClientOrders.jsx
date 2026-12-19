import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  resolveDaNangCoords,
  resolveTechnicianCoords
} from '../../services/mockApi';
import { fetchDrivingRoute } from '../../utils/daNangGeo';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import { OrderStatusBadge } from '../../components/common/StatusBadge';
import { RatingStars } from '../../components/common/RatingStars';
import { Modal } from '../../components/common/Modal';
import { DirectBookingModal } from '../../components/common/DirectBookingModal';
import { DirectChatModal } from './DirectChatModal';
import {
  MessageSquare,
  Star,
  CheckCircle,
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  ShieldCheck,
  Plus,
  Heart,
  XCircle,
  Search,
  X,
  Banknote,
  QrCode,
  Copy,
  Check,
  Phone,
  RotateCcw,
  Zap,
  Droplets,
  Wind,
  Tv,
  Key,
  ShieldAlert,
  Navigation,
  Receipt,
  Sparkles,
  FileText
} from 'lucide-react';

const CANCEL_PRESET_REASONS = [
  'Gia đình đã tự khắc phục được sự cố tại nhà',
  'Muốn thay đổi lịch hẹn hoặc địa chỉ nhận thợ',
  'Thời gian chờ kỹ thuật viên di chuyển lâu hơn dự kiến',
  'Đặt nhầm hạng mục dịch vụ sửa chữa',
  'Lý do khác (nhập chi tiết bên dưới)',
];

const VIETQR_BANK_INFO = {
  bankId: 'MB',
  bankName: 'MB Bank (Ngân hàng Quân Đội)',
  accountNo: '0905888999',
  accountName: 'TRAM DIEU PHOI RADIX DA NANG',
};

const buildVietQrUrl = (amount, orderNumber) => {
  const cleanAmount = Math.max(0, Number(amount) || 0);
  const memo = `RADIX ${orderNumber || 'ORDER'}`;
  return (
    `https://img.vietqr.io/image/${VIETQR_BANK_INFO.bankId}-${VIETQR_BANK_INFO.accountNo}-compact2.png` +
    `?amount=${cleanAmount}` +
    `&addInfo=${encodeURIComponent(memo)}` +
    `&accountName=${encodeURIComponent(VIETQR_BANK_INFO.accountName)}`
  );
};

const isOrderInOngoing = (ord) => {
  if (!ord) return false;
  if (ord.status === 'in_progress' || ord.status === 'completed') return true;
  return ['pending', 'accepted'].includes(ord.status) && ord.urgency !== 'scheduled';
};

const isOrderInScheduled = (ord) => {
  if (!ord) return false;
  return ['pending', 'accepted'].includes(ord.status) && ord.urgency === 'scheduled';
};

const getOrderTab = (ord) => {
  if (isOrderInOngoing(ord)) return 'ongoing';
  if (isOrderInScheduled(ord)) return 'scheduled';
  return 'history';
};

const getHistoryDateBucket = (iso) => {
  if (!iso) return 'Trước đó';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Trước đó';
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;
  const orderDayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  if (orderDayStart >= todayStart) return 'Hôm nay';
  if (orderDayStart >= yesterdayStart) return 'Hôm qua';
  return 'Trước đó';
};

const getStatusStripeClass = (status) => {
  switch (status) {
    case 'pending':
      return 'bg-amber-500';
    case 'accepted':
    case 'in_progress':
      return 'bg-blue-600';
    case 'completed':
      return 'bg-emerald-600';
    case 'finished':
      return 'bg-teal-600';
    case 'cancelled':
      return 'bg-rose-500';
    default:
      return 'bg-slate-400';
  }
};

const formatShortTime = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mm} · ${dd}/${mo}`;
};

const computeWarrantyInfo = (order) => {
  const code = order.warrantyCode || `RD-BH-${order.orderNumber}`;
  let expDate = order.warrantyExpiresAt ? new Date(order.warrantyExpiresAt) : null;
  if (!expDate || Number.isNaN(expDate.getTime())) {
    const base = order.paidAt || order.completedAt || order.createdAt;
    const start = base ? new Date(base) : new Date();
    expDate = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
  }
  const diffMs = expDate.getTime() - Date.now();
  const daysLeft = Math.max(0, Math.min(30, Math.ceil(diffMs / (24 * 60 * 60 * 1000))));
  const isExpired = diffMs <= 0;
  return {
    code,
    expiresDateStr: expDate.toLocaleDateString('vi-VN'),
    daysLeft: isExpired ? 0 : Math.max(1, daysLeft),
    percent: isExpired ? 0 : Math.max(6, Math.round((daysLeft / 30) * 100)),
    isExpired,
  };
};

/**
 * Bản đồ Lộ trình Mini nhúng trực tiếp trong khung Chi tiết Đơn hàng (Leaflet + OpenStreetMap + OSRM)
 */
const OrderMiniRouteMap = ({ order, technicianObj }) => {
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const [routeMeta, setRouteMeta] = useState(null);

  const custCoords = useMemo(() => {
    if (order?.latitude && order?.longitude) {
      return { lat: Number(order.latitude), lng: Number(order.longitude) };
    }
    return resolveDaNangCoords(order?.customerAddress || 'Hải Châu, Đà Nẵng');
  }, [order?.id, order?.latitude, order?.longitude, order?.customerAddress]);

  const techCoords = useMemo(() => {
    if (!order?.technicianId) return null;
    if (technicianObj) return resolveTechnicianCoords(technicianObj);
    return resolveTechnicianCoords({ id: order.technicianId, address: 'Hải Châu, Đà Nẵng' });
  }, [order?.id, order?.technicianId, technicianObj]);

  useEffect(() => {
    const L = window.L;
    if (!L || !mapElRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapElRef.current, {
        center: [custCoords.lat, custCoords.lng],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}', {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const L = window.L;
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!L || !map || !group) return;

    let cancelled = false;
    group.clearLayers();

    const custIcon = L.divIcon({
      className: 'radix-mini-cust',
      html: `<div style="width:26px;height:26px;border-radius:9999px;background:#1D4ED8;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(29,78,216,0.45);display:flex;align-items:center;justify-content:center;color:#fff;font-size:9px;font-weight:800;">NHÀ</div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    L.marker([custCoords.lat, custCoords.lng], { icon: custIcon }).addTo(group);

    if (!techCoords || order?.status === 'cancelled') {
      setRouteMeta(null);
      map.setView([custCoords.lat, custCoords.lng], 14);
      setTimeout(() => map.invalidateSize(), 80);
      return;
    }

    const techIcon = L.divIcon({
      className: 'radix-mini-tech',
      html: `<div style="width:26px;height:26px;border-radius:9999px;background:#0D9488;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(13,148,136,0.45);display:flex;align-items:center;justify-content:center;color:#fff;font-size:8px;font-weight:800;">THỢ</div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    L.marker([techCoords.lat, techCoords.lng], { icon: techIcon }).addTo(group);

    fetchDrivingRoute(
      techCoords.lat,
      techCoords.lng,
      custCoords.lat,
      custCoords.lng
    ).then((route) => {
      if (cancelled || !mapInstanceRef.current || !layerGroupRef.current) return;
      setRouteMeta(route);
      const poly = L.polyline(route.coordinates, {
        color: '#2563EB',
        weight: 4,
        opacity: 0.9,
        className: 'radix-route-line-animated',
      }).addTo(layerGroupRef.current);
      mapInstanceRef.current.fitBounds(poly.getBounds(), {
        padding: [28, 28],
        maxZoom: 15,
      });
      setTimeout(() => mapInstanceRef.current?.invalidateSize(), 80);
    });

    return () => {
      cancelled = true;
    };
  }, [order?.id, order?.status, custCoords.lat, custCoords.lng, techCoords?.lat, techCoords?.lng]);

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 relative">
      <div ref={mapElRef} className="w-full h-44 z-0" />
      <div className="px-3.5 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 text-slate-600 min-w-0">
          <Navigation className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
          <span className="truncate font-medium">{order.customerAddress}</span>
        </div>
        {routeMeta && order.technicianName ? (
          <span className="font-mono font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md flex-shrink-0">
            {routeMeta.distanceKm} km · ~{routeMeta.durationMin} phút di chuyển
          </span>
        ) : (
          <span className="text-slate-400 font-medium flex-shrink-0">
            Định vị TP. Đà Nẵng
          </span>
        )}
      </div>
    </div>
  );
};

export const ClientOrders = () => {
  const {
    orders,
    technicians,
    categories,
    updateOrderPaymentMethod,
    confirmAndReviewOrder,
    cancelOrder,
    createDispute,
    isFavoriteTech,
    toggleFavoriteTech,
    getUnreadChatCount
  } = useApp();
  const { currentUser, role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filterStatus, setFilterStatus] = useState('ongoing'); // ongoing | scheduled | history
  const [historySubFilter, setHistorySubFilter] = useState('all'); // all | finished | cancelled
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Modals
  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [reviewOrderTarget, setReviewOrderTarget] = useState(null);
  const [rebookTechTarget, setRebookTechTarget] = useState(null);
  const [disputeOrderTarget, setDisputeOrderTarget] = useState(null);
  const [disputeIssueType, setDisputeIssueType] = useState('Khiếu nại phát sinh chi phí linh kiện');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [cancelOrderTarget, setCancelOrderTarget] = useState(null);
  const [selectedCancelPreset, setSelectedCancelPreset] = useState(CANCEL_PRESET_REASONS[0]);
  const [customCancelReason, setCustomCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [clientToast, setClientToast] = useState('');

  // Checkout & Inline Rating states inside Detail Inspector
  const [checkoutMethod, setCheckoutMethod] = useState('cash');
  const [paymentRefInput, setPaymentRefInput] = useState('');
  const [inlineRating, setInlineRating] = useState(5);
  const [inlineComment, setInlineComment] = useState('');
  const [qrLoadError, setQrLoadError] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  // Modal rating state (for rating an already finished order)
  const [ratingScore, setRatingScore] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const detailInspectorRef = useRef(null);

  // Chỉ lấy các đơn thuộc về Khách hàng đang đăng nhập (Admin xem được toàn bộ khi kiểm thử)
  const myOrders = useMemo(() => {
    return orders.filter((ord) => {
      if (role === 'admin') return true;
      if (!currentUser) return false;
      return (
        String(ord.customerId) === String(currentUser.id) ||
        ord.customerName === currentUser.fullName
      );
    });
  }, [orders, role, currentUser]);

  // Lọc đơn hàng theo 3 tab chuẩn Grab/Xanh SM + bộ lọc phụ Lịch sử + loại dịch vụ + ô tìm kiếm
  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = myOrders.filter((ord) => {
      if (filterStatus === 'ongoing' && !isOrderInOngoing(ord)) {
        return false;
      }
      if (filterStatus === 'scheduled' && !isOrderInScheduled(ord)) {
        return false;
      }
      if (filterStatus === 'history') {
        if (!['finished', 'cancelled'].includes(ord.status)) return false;
        if (historySubFilter === 'finished' && ord.status !== 'finished') return false;
        if (historySubFilter === 'cancelled' && ord.status !== 'cancelled') return false;
      }
      if (filterCategory !== 'all' && ord.categoryCode !== filterCategory) {
        return false;
      }
      if (!q) return true;
      return (
        (ord.orderNumber || '').toLowerCase().includes(q) ||
        (ord.serviceTitle || '').toLowerCase().includes(q) ||
        (ord.description || '').toLowerCase().includes(q) ||
        (ord.categoryName || '').toLowerCase().includes(q) ||
        (ord.technicianName || '').toLowerCase().includes(q) ||
        (ord.customerAddress || '').toLowerCase().includes(q)
      );
    });

    // Ở tab Đang diễn ra: luôn ghim đơn chờ nghiệm thu & thanh toán ('completed') lên đầu
    if (filterStatus === 'ongoing') {
      return [...list].sort((a, b) => {
        const aScore = a.status === 'completed' ? 0 : a.status === 'in_progress' ? 1 : 2;
        const bScore = b.status === 'completed' ? 0 : b.status === 'in_progress' ? 1 : 2;
        if (aScore !== bScore) return aScore - bScore;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
    }

    return list;
  }, [myOrders, filterStatus, historySubFilter, filterCategory, searchQuery]);

  // Tự động chọn đơn đầu tiên hoặc đồng bộ theo URL (?order= / ?chat=)
  useEffect(() => {
    const chatOrderId = searchParams.get('chat');
    const urlOrderId = searchParams.get('order');

    if (chatOrderId) {
      const found = orders.find((o) => String(o.id) === String(chatOrderId));
      if (found) {
        setFilterStatus(getOrderTab(found));
        setSelectedOrderId(found.id);
        setActiveChatOrder(found);
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('chat');
        setSearchParams(nextParams, { replace: true });
        return;
      }
    }

    if (urlOrderId) {
      const found = myOrders.find(
        (o) => String(o.id) === String(urlOrderId) || o.orderNumber === urlOrderId
      );
      if (found) {
        setFilterStatus(getOrderTab(found));
        setSelectedOrderId(found.id);
        return;
      }
    }
  }, [searchParams, orders, myOrders, setSearchParams]);

  // Giữ selectedOrderId luôn trỏ vào một đơn hợp lệ trong danh sách đang lọc
  useEffect(() => {
    if (filteredOrders.length === 0) {
      setSelectedOrderId(null);
      return;
    }
    const stillExists = filteredOrders.some((o) => String(o.id) === String(selectedOrderId));
    if (!stillExists) {
      // Ưu tiên chọn đơn đang chờ nghiệm thu ('completed') nếu có để khách thao tác ngay
      const readyToCheckout = filteredOrders.find((o) => o.status === 'completed');
      setSelectedOrderId((readyToCheckout || filteredOrders[0]).id);
    }
  }, [filteredOrders, selectedOrderId]);

  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return filteredOrders[0] || null;
    return (
      myOrders.find((o) => String(o.id) === String(selectedOrderId)) ||
      filteredOrders[0] ||
      null
    );
  }, [myOrders, filteredOrders, selectedOrderId]);

  // Đồng bộ phương thức thanh toán khi chuyển sang đơn khác
  useEffect(() => {
    if (!selectedOrder) return;
    setCheckoutMethod(selectedOrder.paymentMethod || 'cash');
    setPaymentRefInput(selectedOrder.paymentReference || '');
    setInlineRating(5);
    setInlineComment('');
    setQrLoadError(false);
  }, [selectedOrder?.id]);

  const selectedTechnicianObj = useMemo(() => {
    if (!selectedOrder?.technicianId) return null;
    return (
      technicians.find((t) => String(t.id) === String(selectedOrder.technicianId)) || {
        id: selectedOrder.technicianId,
        fullName: selectedOrder.technicianName || 'Kỹ thuật viên RADIX',
        specialty: selectedOrder.categoryName || 'Kỹ thuật viên sửa chữa',
        phone: selectedOrder.technicianPhone || '0905 888 999',
        avatar: resolveAvatarSrc(selectedOrder.technicianAvatar),
        rating: 4.9,
        distanceKm: 1.5,
        isAvailable: true,
        categoryCodes: [selectedOrder.categoryCode || 'electric'],
      }
    );
  }, [selectedOrder, technicians]);

  // Thống kê KPI trên đầu trang (tách rạch ròi Đang diễn ra / Lịch hẹn / Lịch sử)
  const ongoingCount = myOrders.filter(isOrderInOngoing).length;
  const scheduledCount = myOrders.filter(isOrderInScheduled).length;
  const awaitingCheckoutCount = myOrders.filter((o) => o.status === 'completed').length;
  const finishedCount = myOrders.filter((o) => o.status === 'finished').length;
  const cancelledCount = myOrders.filter((o) => o.status === 'cancelled').length;
  const historyCount = finishedCount + cancelledCount;

  const showToast = (msg) => {
    setClientToast(msg);
    setTimeout(() => setClientToast(''), 5500);
  };

  const handleCopyText = (key, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleSelectOrderCard = (ord) => {
    setSelectedOrderId(ord.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setTimeout(() => {
        detailInspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleSwitchPaymentPreference = (orderId, method) => {
    setCheckoutMethod(method);
    updateOrderPaymentMethod(orderId, method);
  };

  // Xác nhận thanh toán (Tiền mặt / VietQR) & Kích hoạt Bảo hành trực tiếp từ Detail Inspector
  const handleInlineCheckoutConfirm = (withReview = true) => {
    if (!selectedOrder) return;
    const methodLabel =
      checkoutMethod === 'bank_transfer' ? 'Chuyển khoản VietQR 24/7' : 'Tiền mặt tại nhà';

    confirmAndReviewOrder(
      selectedOrder.id,
      withReview ? inlineRating : null,
      withReview
        ? inlineComment.trim() ||
            'Kỹ thuật viên làm việc cẩn thận, xử lý dứt điểm sự cố và hướng dẫn sử dụng thiết bị chu đáo.'
        : '',
      !withReview,
      {
        paymentMethod: checkoutMethod,
        paymentReference: paymentRefInput.trim(),
      }
    );

    showToast(
      `Đã xác nhận thanh toán (${methodLabel}) cho đơn #${selectedOrder.orderNumber} và kích hoạt Thẻ Bảo hành Điện tử 30 ngày!`
    );
  };

  // Mở modal đánh giá bổ sung (dành cho đơn đã hoàn tất nhưng khách chọn đánh giá sau)
  const handleOpenReviewModal = (ord) => {
    setReviewOrderTarget(ord);
    setRatingScore(5);
    setReviewComment('');
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewOrderTarget) return;

    confirmAndReviewOrder(
      reviewOrderTarget.id,
      ratingScore,
      reviewComment.trim() ||
        'Kỹ thuật viên làm việc cẩn thận, xử lý dứt điểm sự cố và hướng dẫn sử dụng thiết bị chu đáo.',
      false,
      {
        paymentMethod: reviewOrderTarget.paymentMethod || 'cash',
        paymentReference: reviewOrderTarget.paymentReference || '',
      }
    );

    const ordNo = reviewOrderTarget.orderNumber;
    setReviewOrderTarget(null);
    showToast(`Cảm ơn bạn đã gửi đánh giá ${ratingScore}★ cho đơn hàng #${ordNo}!`);
  };

  const handleOpenCancelModal = (ord) => {
    setCancelOrderTarget(ord);
    setSelectedCancelPreset(CANCEL_PRESET_REASONS[0]);
    setCustomCancelReason('');
    setCancelError('');
  };

  const handleConfirmCancelOrder = (e) => {
    e.preventDefault();
    if (!cancelOrderTarget) return;

    const isOther =
      selectedCancelPreset === CANCEL_PRESET_REASONS[CANCEL_PRESET_REASONS.length - 1];
    const finalReason = isOther
      ? customCancelReason.trim()
      : customCancelReason.trim()
      ? `${selectedCancelPreset} — ${customCancelReason.trim()}`
      : selectedCancelPreset;

    if (!finalReason || (isOther && customCancelReason.trim().length < 5)) {
      setCancelError('Vui lòng nhập cụ thể lý do hủy đơn hàng (tối thiểu 5 ký tự).');
      return;
    }

    cancelOrder(cancelOrderTarget.id, finalReason);
    const cancelledNo = cancelOrderTarget.orderNumber;
    setCancelOrderTarget(null);
    showToast(
      `Đã hủy đơn hàng #${cancelledNo}. Lý do hủy đã được ghi nhận và thông báo cho kỹ thuật viên.`
    );
  };

  const handleOpenDisputeModal = (ord) => {
    setDisputeOrderTarget(ord);
    setDisputeIssueType(
      ord.status === 'finished'
        ? 'Phản ánh chất lượng sửa chữa & bảo hành'
        : 'Khiếu nại phát sinh chi phí linh kiện'
    );
    setDisputeDesc('');
  };

  const handleDisputeSubmit = (e) => {
    e.preventDefault();
    if (!disputeOrderTarget || !disputeDesc.trim()) return;
    const created = createDispute({
      orderId: disputeOrderTarget.id,
      orderNumber: disputeOrderTarget.orderNumber,
      customerName: disputeOrderTarget.customerName,
      technicianName: disputeOrderTarget.technicianName,
      categoryName: disputeOrderTarget.categoryName,
      issueType: disputeIssueType,
      description: disputeDesc.trim(),
    });
    setDisputeOrderTarget(null);
    showToast(
      `Đã gửi yêu cầu hỗ trợ / bảo hành mã #${created.id} lên Ban Quản trị RADIX. Admin sẽ đối soát ngay!`
    );
  };

  const getStepProgress = (status) => {
    switch (status) {
      case 'pending': return 1;
      case 'accepted': return 2;
      case 'in_progress': return 3;
      case 'completed': return 4;
      case 'finished': return 5;
      case 'cancelled': return 0;
      default: return 1;
    }
  };

  const getCategoryIcon = (code) => {
    switch (code) {
      case 'electric': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'plumbing': return <Droplets className="w-4 h-4 text-blue-600" />;
      case 'hvac': return <Wind className="w-4 h-4 text-teal-600" />;
      case 'appliances': return <Tv className="w-4 h-4 text-blue-700" />;
      case 'locksmith': return <Key className="w-4 h-4 text-emerald-600" />;
      case 'waterproofing': return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      default: return <Zap className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* COMPACT GRAB / XANH SM HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Hoạt động của tôi
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
            <span>
              <strong className="text-slate-800">{ongoingCount}</strong> đang diễn ra
            </span>
            <span>·</span>
            <span>
              <strong className="text-slate-800">{scheduledCount}</strong> lịch hẹn
            </span>
            <span>·</span>
            <span>
              <strong className="text-slate-800">{finishedCount}</strong> hoàn tất
            </span>
            {awaitingCheckoutCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                {awaitingCheckoutCount} đơn chờ thanh toán
              </span>
            )}
          </div>
        </div>

        <Link
          to="/matching"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Đặt thợ mới</span>
        </Link>
      </div>

      {/* TOAST FEEDBACK */}
      {clientToast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{clientToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setClientToast('')}
            className="text-emerald-700 hover:text-emerald-900 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2-COLUMN MASTER – DETAIL WORKSPACE (4 / 8 THOÁNG RÕ) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= CỘT TRÁI (4 COLS): MASTER ORDER LIST ================= */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3.5">
          {/* Search Input + Category Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <div className="relative sm:col-span-7">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm mã #RDX, sự cố, thợ, địa chỉ..."
                className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none text-xs text-slate-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="sm:col-span-5">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Lọc theo hạng mục dịch vụ"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none text-xs font-medium text-slate-800"
              >
                <option value="all">Tất cả dịch vụ</option>
                {(categories || []).map((cat) => (
                  <option key={cat.code} value={cat.code}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3 Primary Tabs chuẩn Grab / Xanh SM: Đang diễn ra · Lịch hẹn · Lịch sử */}
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: 'ongoing', label: 'Đang diễn ra', count: ongoingCount },
              { id: 'scheduled', label: 'Lịch hẹn', count: scheduledCount },
              { id: 'history', label: 'Lịch sử', count: historyCount },
            ].map((tab) => {
              const active = filterStatus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className={`py-2 px-2 rounded-xl font-bold transition-colors text-center truncate ${
                    active
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          {/* Sub-filter gọn khi xem Lịch sử */}
          {filterStatus === 'history' && (
            <div className="flex items-center justify-between gap-2 text-[11px] bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200/70">
              <span className="text-slate-500 font-medium">Lọc lịch sử:</span>
              <div className="flex items-center gap-1">
                {[
                  { id: 'all', label: `Tất cả (${historyCount})` },
                  { id: 'finished', label: `Hoàn tất (${finishedCount})` },
                  { id: 'cancelled', label: `Đã hủy (${cancelledCount})` },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setHistorySubFilter(sub.id)}
                    className={`px-2 py-1 rounded-lg font-semibold transition-colors ${
                      historySubFilter === sub.id
                        ? 'bg-white text-blue-700 shadow-2xs border border-blue-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Master Scrollable Cards */}
          {filteredOrders.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-3 border border-dashed border-slate-200 rounded-xl">
              <p className="text-xs font-medium text-slate-600">
                {searchQuery || filterCategory !== 'all'
                  ? 'Không tìm thấy đơn hàng nào khớp với bộ lọc hiện tại.'
                  : filterStatus === 'ongoing'
                  ? 'Hiện không có ca sửa chữa nào đang diễn ra.'
                  : filterStatus === 'scheduled'
                  ? 'Bạn chưa có lịch hẹn sắp tới nào.'
                  : 'Chưa có đơn hàng nào trong lịch sử.'}
              </p>
              {searchQuery || filterCategory !== 'all' ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterCategory('all');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Link
                    to="/matching"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Đặt thợ ngay
                  </Link>
                  {filterStatus === 'ongoing' && scheduledCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilterStatus('scheduled')}
                      className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold"
                    >
                      Xem {scheduledCount} lịch hẹn
                    </button>
                  )}
                  {filterStatus === 'ongoing' && historyCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilterStatus('history')}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Xem lịch sử ({historyCount})
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
              {filteredOrders.map((ord, idx) => {
                const isSelected = selectedOrder && String(selectedOrder.id) === String(ord.id);
                const needsCheckout = ord.status === 'completed';
                const createdLabel = formatShortTime(ord.createdAt);
                const isScheduled = ord.urgency === 'scheduled';
                const shortAddr = (ord.customerAddress || '').split(',')[0].trim();
                const unreadChat = getUnreadChatCount(ord.id);
                const currentBucket =
                  filterStatus === 'history' ? getHistoryDateBucket(ord.createdAt) : null;
                const prevBucket =
                  filterStatus === 'history' && idx > 0
                    ? getHistoryDateBucket(filteredOrders[idx - 1].createdAt)
                    : null;
                const showDateHeader =
                  filterStatus === 'history' && currentBucket && currentBucket !== prevBucket;

                return (
                  <div key={ord.id} className="space-y-2">
                    {showDateHeader && (
                      <div className="flex items-center gap-2 pt-1.5 pb-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {currentBucket}
                        </span>
                        <span className="h-px flex-1 bg-slate-200/80" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSelectOrderCard(ord)}
                      className={`w-full text-left pl-4 pr-3.5 py-3.5 rounded-xl border transition-all relative overflow-hidden ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15 shadow-xs'
                          : needsCheckout
                          ? 'border-emerald-300 bg-emerald-50/20 hover:border-emerald-400'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                    {/* Thanh màu định danh trạng thái bên trái */}
                    <span
                      className={`absolute left-0 top-0 bottom-0 w-1.5 ${getStatusStripeClass(
                        ord.status
                      )}`}
                    />

                    {/* Dòng 1: Icon + Tiêu đề dịch vụ + Trạng thái */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center flex-shrink-0">
                          {getCategoryIcon(ord.categoryCode)}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1">
                          {ord.serviceTitle}
                        </h3>
                      </div>
                      <OrderStatusBadge status={ord.status} />
                    </div>

                    {/* Dòng 2: Mã đơn + Thời gian / Lịch hẹn + Địa chỉ ngắn */}
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                      <span className="font-mono font-bold text-slate-700">
                        #{ord.orderNumber}
                      </span>
                      <span>·</span>
                      {isScheduled ? (
                        <span className="text-teal-700 font-semibold truncate max-w-[150px]">
                          Hẹn: {ord.scheduledTime}
                        </span>
                      ) : (
                        <span className="font-mono">{createdLabel}</span>
                      )}
                      {shortAddr && (
                        <>
                          <span>·</span>
                          <span className="truncate max-w-[140px]">{shortAddr}</span>
                        </>
                      )}
                    </div>

                    {/* Dòng 3: Tên thợ + Tin nhắn mới (nếu có) + Giá */}
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2 min-w-0">
                        {ord.technicianName ? (
                          <span className="text-slate-700 font-medium truncate">
                            {ord.technicianName}
                          </span>
                        ) : (
                          <span className="text-amber-600 font-medium truncate">
                            Đang tìm thợ...
                          </span>
                        )}
                        {unreadChat > 0 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex-shrink-0">
                            <MessageSquare className="w-2.5 h-2.5" />
                            <span>{unreadChat}</span>
                          </span>
                        )}
                      </div>

                      <strong className="font-mono text-xs font-extrabold text-blue-700 flex-shrink-0">
                        {ord.finalPrice != null
                          ? `${ord.finalPrice.toLocaleString('vi-VN')} đ`
                          : ord.estimatedPrice.split('-')[0]?.trim()}
                      </strong>
                    </div>

                    {needsCheckout && (
                      <div className="mt-2.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-between">
                        <span>Chờ bạn thanh toán &amp; nghiệm thu</span>
                        <span>→</span>
                      </div>
                    )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ================= CỘT PHẢI (8 COLS): STICKY ORDER DETAIL INSPECTOR ================= */}
        <div
          id="order-detail-inspector"
          ref={detailInspectorRef}
          className="lg:col-span-8 lg:sticky lg:top-20 space-y-5"
        >
          {!selectedOrder ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3 shadow-2xs">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">
                Chọn một đơn hàng ở cột bên trái để xem chi tiết
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Toàn bộ lộ trình GPS, hóa đơn nghiệm thu VietQR / Tiền mặt và Thẻ Bảo hành Điện tử 30 ngày sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-6">
              {/* 1. INSPECTOR HEADER & QUICK ACTIONS */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-mono text-xs font-black">
                      #{selectedOrder.orderNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 text-xs font-semibold">
                      {getCategoryIcon(selectedOrder.categoryCode)}
                      <span>{selectedOrder.categoryName}</span>
                    </span>
                    <OrderStatusBadge status={selectedOrder.status} />
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-snug pt-1">
                    {selectedOrder.serviceTitle}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedOrder.description}
                  </p>
                </div>

                {/* Top Quick Action Buttons */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-shrink-0">
                  {selectedOrder.technicianId && selectedOrder.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => setActiveChatOrder(selectedOrder)}
                      className="relative px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-2xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat với thợ</span>
                      {getUnreadChatCount(selectedOrder.id) > 0 && (
                        <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center border border-white/80">
                          {getUnreadChatCount(selectedOrder.id)}
                        </span>
                      )}
                    </button>
                  )}
                  {selectedOrder.technicianPhone && selectedOrder.status !== 'cancelled' && (
                    <a
                      href={`tel:${selectedOrder.technicianPhone.replace(/\s+/g, '')}`}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-teal-600" />
                      <span>Gọi thợ</span>
                    </a>
                  )}
                </div>
              </div>

              {/* 2. TIMELINE 5 BƯỚC KÈM MỐC THỜI GIAN THỰC */}
              {selectedOrder.status !== 'cancelled' ? (
                <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Tiến độ xử lý thời gian thực
                    </span>
                    <span className="text-[11px] text-blue-700 font-semibold flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Lịch hẹn: <strong>{selectedOrder.scheduledTime}</strong>
                    </span>
                  </div>

                  {(() => {
                    const currentStep = getStepProgress(selectedOrder.status);
                    const steps = [
                      { step: 1, label: 'Tạo yêu cầu', time: formatShortTime(selectedOrder.createdAt) },
                      { step: 2, label: 'Thợ nhận đơn', time: formatShortTime(selectedOrder.acceptedAt) },
                      { step: 3, label: 'Đang sửa chữa', time: formatShortTime(selectedOrder.startedAt) },
                      { step: 4, label: 'Chờ nghiệm thu', time: formatShortTime(selectedOrder.completedAt) },
                      {
                        step: 5,
                        label: 'Bảo hành 30 ngày',
                        time: formatShortTime(selectedOrder.paidAt || (selectedOrder.status === 'finished' ? selectedOrder.completedAt : null)),
                      },
                    ];

                    return (
                      <div className="grid grid-cols-5 text-center text-xs pt-1">
                        {steps.map((s) => {
                          const isDone = currentStep >= s.step;
                          const isCurrent = currentStep === s.step;
                          return (
                            <div key={s.step} className="flex flex-col items-center relative px-0.5">
                              {s.step < 5 && (
                                <div className="absolute top-3.5 left-1/2 w-full h-1 bg-slate-200 overflow-hidden">
                                  <div
                                    className={`w-full h-full bg-blue-600 origin-left transition-transform duration-500 ease-out ${
                                      currentStep > s.step ? 'scale-x-100' : 'scale-x-0'
                                    }`}
                                  />
                                </div>
                              )}
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs relative z-10 transition-colors ${
                                  isDone
                                    ? s.step === 5
                                      ? 'bg-teal-600 text-white'
                                      : 'bg-blue-600 text-white'
                                    : 'bg-slate-200 text-slate-500'
                                } ${isCurrent ? 'radix-step-current' : ''}`}
                              >
                                {isDone && currentStep > s.step ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  s.step
                                )}
                              </div>
                              <span
                                className={`mt-2 text-[11px] leading-tight ${
                                  isCurrent
                                    ? 'text-blue-700 font-bold'
                                    : isDone
                                    ? 'text-slate-800 font-semibold'
                                    : 'text-slate-400 font-medium'
                                }`}
                              >
                                {s.label}
                              </span>
                              {s.time && (
                                <span className="text-[10px] font-mono text-slate-400 mt-0.5 hidden sm:block">
                                  {s.time}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="p-4 bg-rose-50/80 border border-rose-200 rounded-xl flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-bold text-rose-900 block">
                        Đơn hàng đã hủy lịch hẹn
                      </span>
                      <p className="text-rose-800">
                        <strong>Lý do ghi nhận:</strong>{' '}
                        {selectedOrder.cancelReason || 'Khách hàng thay đổi nhu cầu sửa chữa.'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/matching?cat=${selectedOrder.categoryCode}`}
                    className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 font-bold text-[11px] flex-shrink-0"
                  >
                    Đặt lại đơn mới
                  </Link>
                </div>
              )}

              {/* 3. CHECKOUT & VIETQR PANEL (HIỂN THỊ NỔI BẬT KHI THỢ ĐÃ BÁO COMPLETED) */}
              {selectedOrder.status === 'completed' && (
                <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/30 p-5 space-y-4 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-200/70">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                        <Sparkles className="w-3.5 h-3.5" /> Bước 4/5 · Nghiệm thu &amp; Quyết toán đơn hàng
                      </span>
                      <h3 className="text-base font-black text-slate-900 mt-0.5">
                        Kiểm tra vận hành &amp; Chọn hình thức thanh toán
                      </h3>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-[11px] text-slate-500 block">Tổng thanh toán thực tế</span>
                      <strong className="text-xl font-black font-mono text-emerald-700">
                        {(selectedOrder.finalPrice || 0).toLocaleString('vi-VN')} đ
                      </strong>
                    </div>
                  </div>

                  {selectedOrder.priceNote && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <strong>Chi tiết hạng mục &amp; vật tư thợ bàn giao:</strong> {selectedOrder.priceNote}
                    </div>
                  )}

                  {/* Switcher: Tiền mặt vs Chuyển khoản VietQR */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Chọn phương thức thanh toán
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleSwitchPaymentPreference(selectedOrder.id, 'cash')}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                          checkoutMethod === 'cash'
                            ? 'border-emerald-600 bg-white ring-2 ring-emerald-600/15'
                            : 'border-slate-200 bg-white/70 hover:bg-white'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            checkoutMethod === 'cash'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Banknote className="w-5 h-5" />
                        </div>
                        <div>
                          <strong className="text-xs font-bold text-slate-900 block">
                            Tiền mặt tại nhà
                          </strong>
                          <span className="text-[11px] text-slate-500">
                            Trao trực tiếp cho kỹ thuật viên
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSwitchPaymentPreference(selectedOrder.id, 'bank_transfer')}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                          checkoutMethod === 'bank_transfer'
                            ? 'border-blue-600 bg-white ring-2 ring-blue-600/15'
                            : 'border-slate-200 bg-white/70 hover:bg-white'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            checkoutMethod === 'bank_transfer'
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <QrCode className="w-5 h-5" />
                        </div>
                        <div>
                          <strong className="text-xs font-bold text-slate-900 block">
                            Chuyển khoản VietQR 24/7
                          </strong>
                          <span className="text-[11px] text-slate-500">
                            Quét mã tự điền số tiền &amp; nội dung
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* VietQR Dynamic Card OR Cash Instruction */}
                  {checkoutMethod === 'bank_transfer' ? (
                    <div className="bg-white rounded-xl border border-blue-200 p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-5 flex flex-col items-center">
                        {!qrLoadError ? (
                          <img
                            src={buildVietQrUrl(selectedOrder.finalPrice || 0, selectedOrder.orderNumber)}
                            alt={`VietQR ${selectedOrder.orderNumber}`}
                            onError={() => setQrLoadError(true)}
                            className="vietqr-scannable-img w-44 h-44 object-contain rounded-xl border border-slate-200 p-1.5 bg-white"
                          />
                        ) : (
                          <div className="w-44 h-44 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 flex flex-col items-center justify-center p-3 text-center">
                            <QrCode className="w-12 h-12 text-blue-600 mb-1.5" />
                            <span className="text-[11px] font-bold text-blue-900">
                              NAPAS 24/7 VietQR
                            </span>
                            <span className="text-[10px] text-slate-500 mt-0.5">
                              Chuyển khoản theo STK bên cạnh
                            </span>
                          </div>
                        )}
                        <span className="text-[10px] text-slate-500 mt-1.5 text-center">
                          Mở App Ngân hàng / MoMo bất kỳ để quét
                        </span>
                      </div>

                      <div className="sm:col-span-7 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Ngân hàng thụ hưởng:</span>
                          <strong className="text-slate-900">{VIETQR_BANK_INFO.bankName}</strong>
                        </div>
                        <div className="flex items-center justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Chủ tài khoản:</span>
                          <strong className="font-mono text-slate-900 text-[11px]">
                            {VIETQR_BANK_INFO.accountName}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Số tài khoản:</span>
                          <div className="flex items-center gap-1.5">
                            <strong className="font-mono text-blue-700 text-sm">
                              {VIETQR_BANK_INFO.accountNo}
                            </strong>
                            <button
                              type="button"
                              onClick={() => handleCopyText('stk', VIETQR_BANK_INFO.accountNo)}
                              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold flex items-center gap-1"
                            >
                              {copiedKey === 'stk' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedKey === 'stk' ? 'Đã chép' : 'Chép'}</span>
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Nội dung CK:</span>
                          <div className="flex items-center gap-1.5">
                            <strong className="font-mono text-teal-700">
                              RADIX {selectedOrder.orderNumber}
                            </strong>
                            <button
                              type="button"
                              onClick={() => handleCopyText('memo', `RADIX ${selectedOrder.orderNumber}`)}
                              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold flex items-center gap-1"
                            >
                              {copiedKey === 'memo' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedKey === 'memo' ? 'Đã chép' : 'Chép'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="pt-1">
                          <input
                            type="text"
                            value={paymentRefInput}
                            onChange={(e) => setPaymentRefInput(e.target.value)}
                            placeholder="Mã giao dịch ngân hàng (Tùy chọn, VD: FT26338...)"
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-white border border-emerald-200 text-xs text-slate-700 flex items-start gap-2.5">
                      <Banknote className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        Quý khách vui lòng thanh toán trực tiếp{' '}
                        <strong className="font-mono text-emerald-700">
                          {(selectedOrder.finalPrice || 0).toLocaleString('vi-VN')} đ
                        </strong>{' '}
                        cho kỹ thuật viên <strong>{selectedOrder.technicianName}</strong>, sau đó bấm xác nhận bên dưới để nhận Biên lai điện tử và Thẻ Bảo hành 30 ngày.
                      </p>
                    </div>
                  )}

                  {/* Inline Rating + Submit Checkout */}
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        Đánh giá nhanh chất lượng phục vụ của thợ:
                      </span>
                      <div className="flex items-center gap-2">
                        <RatingStars
                          rating={inlineRating}
                          size="md"
                          interactive={true}
                          onRatingChange={(s) => setInlineRating(s)}
                        />
                        <span className="text-xs font-mono font-bold text-amber-600">
                          {inlineRating}/5★
                        </span>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={inlineComment}
                      onChange={(e) => setInlineComment(e.target.value)}
                      placeholder="Nhận xét thêm (Tùy chọn: Thợ đúng giờ, làm sạch sẽ, đúng giá niêm yết...)"
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleInlineCheckoutConfirm(false)}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        Chỉ xác nhận thanh toán (Đánh giá sau)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleInlineCheckoutConfirm(true)}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Xác nhận Đã thanh toán &amp; Kích hoạt Bảo hành 30 ngày</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. THẺ BẢO HÀNH ĐIỆN TỬ 30 NGÀY & BIÊN LAI THANH TOÁN (KHI ĐƠN ĐÃ FINISHED) */}
              {selectedOrder.status === 'finished' && (() => {
                const warranty = computeWarrantyInfo(selectedOrder);
                const paidViaQr = selectedOrder.paymentMethod === 'bank_transfer';
                const receiptCode =
                  selectedOrder.paymentReference ||
                  `${paidViaQr ? 'VQR' : 'TM'}-${selectedOrder.orderNumber}`;

                return (
                  <div className="rounded-2xl border border-teal-300 bg-gradient-to-br from-teal-50/70 via-white to-blue-50/50 p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-teal-200/70">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700 block">
                            Chứng nhận Bảo hành Điện tử RADIX Care
                          </span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <strong className="font-mono text-sm font-black text-slate-900">
                              #{warranty.code}
                            </strong>
                            <button
                              type="button"
                              onClick={() => handleCopyText('warranty', warranty.code)}
                              className="px-2 py-0.5 rounded bg-white border border-teal-200 text-teal-800 text-[10px] font-semibold flex items-center gap-1 hover:bg-teal-50"
                            >
                              {copiedKey === 'warranty' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedKey === 'warranty' ? 'Đã chép' : 'Sao chép mã'}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold self-start sm:self-auto ${
                          warranty.isExpired
                            ? 'bg-slate-200 text-slate-600'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {warranty.isExpired
                          ? 'Đã hết thời hạn bảo hành'
                          : `● Đang bảo hành (${warranty.daysLeft}/30 ngày)`}
                      </span>
                    </div>

                    {/* Warranty Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>Cam kết xử lý miễn phí 100% nếu tái phát lỗi kỹ thuật cũ</span>
                        <span className="font-mono font-semibold text-slate-800">
                          Hạn đến: {warranty.expiresDateStr}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-600 transition-all duration-500"
                          style={{ width: `${warranty.percent}%` }}
                        />
                      </div>
                    </div>

                    {/* Electronic Receipt Grid */}
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Trạng thái thu
                        </span>
                        <strong className="text-emerald-700 font-bold flex items-center gap-1 mt-0.5">
                          <CheckCircle className="w-3.5 h-3.5" /> Đã thanh toán
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Phương thức
                        </span>
                        <strong className="text-slate-900 font-semibold block mt-0.5">
                          {paidViaQr ? 'VietQR 24/7' : 'Tiền mặt'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Mã biên lai
                        </span>
                        <strong className="font-mono text-slate-800 text-[11px] block mt-0.5 truncate">
                          {receiptCode}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Tổng quyết toán
                        </span>
                        <strong className="font-mono text-blue-700 font-black text-sm block mt-0.5">
                          {(selectedOrder.finalPrice || 0).toLocaleString('vi-VN')} đ
                        </strong>
                      </div>
                    </div>

                    {/* Customer Rating Summary or Button to Rate */}
                    {selectedOrder.rating ? (
                      <div className="p-3 bg-white/90 border border-emerald-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800">Đánh giá của bạn:</span>
                            <RatingStars rating={selectedOrder.rating} size="xs" />
                          </div>
                          {selectedOrder.reviewComment && (
                            <p className="text-slate-600 italic">"{selectedOrder.reviewComment}"</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3 text-xs">
                        <span className="text-amber-900 font-medium">
                          Bạn chưa chấm điểm sao cho kỹ thuật viên ở đơn này.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenReviewModal(selectedOrder)}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1 flex-shrink-0"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Đánh giá 1–5★</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 5. BẢN ĐỒ LỘ TRÌNH MINI — CHỈ HIỆN CHO ĐƠN ĐANG DIỄN RA / LỊCH HẸN */}
              {!['finished', 'cancelled'].includes(selectedOrder.status) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <span>Bản đồ vị trí sửa chữa &amp; Lộ trình kỹ thuật viên</span>
                    </span>
                  </div>
                  <OrderMiniRouteMap
                    order={selectedOrder}
                    technicianObj={selectedTechnicianObj}
                  />
                </div>
              )}

              {/* 6. THÔNG TIN KỸ THUẬT VIÊN & CHI TIẾT BIỂU PHÍ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Technician Box */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Kỹ thuật viên phụ trách
                    </span>
                    {selectedOrder.technicianName ? (
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveAvatarSrc(selectedOrder.technicianAvatar)}
                          alt={selectedOrder.technicianName}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-slate-50 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <strong className="text-sm font-bold text-slate-900 block truncate">
                            {selectedOrder.technicianName}
                          </strong>
                          <span className="text-xs font-mono text-blue-600 block">
                            {selectedOrder.technicianPhone}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5 font-medium">
                        Hệ thống đang phát tín hiệu tìm kỹ thuật viên rảnh gần địa chỉ của bạn nhất...
                      </p>
                    )}
                  </div>

                  {selectedOrder.technicianId && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => toggleFavoriteTech(selectedOrder.technicianId)}
                        className={`flex-1 py-2 px-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          isFavoriteTech(selectedOrder.technicianId)
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-white border-slate-200 text-slate-700 hover:text-rose-600'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isFavoriteTech(selectedOrder.technicianId) ? 'fill-rose-500' : ''
                          }`}
                        />
                        <span>
                          {isFavoriteTech(selectedOrder.technicianId) ? 'Đã lưu yêu thích' : 'Lưu thợ'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRebookTechTarget(selectedTechnicianObj)}
                        className="flex-1 py-2 px-2.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-blue-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Đặt lại thợ này</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Pricing & Payment Summary Box */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3 text-xs">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Chi tiết biểu phí &amp; Thanh toán
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Khung giá niêm yết:</span>
                      <span className="font-mono font-semibold text-slate-700">
                        {selectedOrder.estimatedPrice}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Báo giá nghiệm thu:</span>
                      <strong className="font-mono text-sm font-black text-blue-700">
                        {selectedOrder.finalPrice != null
                          ? `${selectedOrder.finalPrice.toLocaleString('vi-VN')} đ`
                          : 'Chờ thợ kiểm tra'}
                      </strong>
                    </div>
                    {selectedOrder.priceNote && selectedOrder.status !== 'completed' && (
                      <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2">
                        <strong>Vật tư / Hạng mục:</strong> {selectedOrder.priceNote}
                      </p>
                    )}
                  </div>

                  {/* Cho phép đổi trước hình thức thanh toán khi đơn đang thực hiện */}
                  {['pending', 'accepted', 'in_progress'].includes(selectedOrder.status) && (
                    <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                      <span className="text-[11px] text-slate-500 block">
                        Hình thức thanh toán dự kiến (có thể đổi):
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSwitchPaymentPreference(selectedOrder.id, 'cash')}
                          className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 ${
                            (selectedOrder.paymentMethod || 'cash') === 'cash'
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          <Banknote className="w-3 h-3" /> Tiền mặt
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleSwitchPaymentPreference(selectedOrder.id, 'bank_transfer')
                          }
                          className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 ${
                            selectedOrder.paymentMethod === 'bank_transfer'
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          <QrCode className="w-3 h-3" /> VietQR
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 7. FOOTER GOVERNANCE ACTIONS (CANCEL / DISPUTE / SUPPORT) */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {['pending', 'accepted'].includes(selectedOrder.status) && (
                    <button
                      type="button"
                      onClick={() => handleOpenCancelModal(selectedOrder)}
                      className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Hủy đơn hàng</span>
                    </button>
                  )}

                  {['in_progress', 'completed', 'finished'].includes(selectedOrder.status) && (
                    <button
                      type="button"
                      onClick={() => handleOpenDisputeModal(selectedOrder)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-800 text-slate-600 text-xs font-semibold transition-colors flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                      <span>
                        {selectedOrder.status === 'finished'
                          ? 'Yêu cầu kích hoạt Bảo hành / Báo sự cố'
                          : 'Báo cáo sự cố / Khiếu nại chi phí'}
                      </span>
                    </button>
                  )}
                </div>

                <span className="text-[11px] text-slate-400">
                  Tổng đài điều phối Đà Nẵng: <strong className="text-slate-600">1900 6868</strong>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL CHAT TRỰC TIẾP */}
      <DirectChatModal
        isOpen={!!activeChatOrder}
        onClose={() => setActiveChatOrder(null)}
        order={activeChatOrder}
      />

      {/* MODAL ĐẶT LẠI THỢ QUEN */}
      <DirectBookingModal
        isOpen={!!rebookTechTarget}
        onClose={() => setRebookTechTarget(null)}
        technician={rebookTechTarget}
      />

      {/* MODAL ĐÁNH GIÁ THỢ BỔ SUNG */}
      <Modal
        isOpen={!!reviewOrderTarget}
        onClose={() => setReviewOrderTarget(null)}
        title="Đánh giá chất lượng kỹ thuật viên"
        maxWidth="max-w-md"
      >
        {reviewOrderTarget && (
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-900 leading-relaxed">
              Đánh giá dịch vụ đơn <strong>#{reviewOrderTarget.orderNumber}</strong> thực hiện bởi kỹ thuật viên{' '}
              <strong>{reviewOrderTarget.technicianName}</strong>.
            </div>

            <div className="text-center py-2 space-y-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
                Mức độ hài lòng của bạn (1 – 5 sao)
              </label>
              <div className="flex justify-center">
                <RatingStars
                  rating={ratingScore}
                  size="lg"
                  interactive={true}
                  onRatingChange={(score) => setRatingScore(score)}
                />
              </div>
              <span className="text-xs font-bold text-amber-600 block">
                {ratingScore === 5
                  ? 'Tuyệt vời (5/5 sao)'
                  : ratingScore === 4
                  ? 'Hài lòng (4/5 sao)'
                  : ratingScore === 3
                  ? 'Bình thường (3/5 sao)'
                  : 'Cần cải thiện'}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Nhận xét thực tế sau khi sửa (Tùy chọn)
              </label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Ví dụ: Thợ đúng giờ, tác phong chuyên nghiệp, thay linh kiện chính hãng..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:bg-white focus:border-blue-600 outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewOrderTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Đóng
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Gửi đánh giá
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* MODAL XÁC NHẬN HỦY ĐƠN HÀNG & BẮT BUỘC NÊU LÝ DO */}
      <Modal
        isOpen={!!cancelOrderTarget}
        onClose={() => setCancelOrderTarget(null)}
        title="Xác nhận hủy đơn hàng & Nêu lý do"
        maxWidth="max-w-md"
      >
        {cancelOrderTarget && (
          <form onSubmit={handleConfirmCancelOrder} className="space-y-4">
            <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-900 leading-relaxed">
              Bạn đang yêu cầu hủy đơn <strong>#{cancelOrderTarget.orderNumber}</strong> ({cancelOrderTarget.serviceTitle}).
              {cancelOrderTarget.technicianName && (
                <span>
                  {' '}Hệ thống sẽ gửi ngay thông báo hủy chuyến tới kỹ thuật viên{' '}
                  <strong>{cancelOrderTarget.technicianName}</strong>.
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                Vui lòng chọn lý do hủy đơn *
              </label>
              <div className="space-y-2">
                {CANCEL_PRESET_REASONS.map((reason) => {
                  const active = selectedCancelPreset === reason;
                  return (
                    <label
                      key={reason}
                      onClick={() => {
                        setSelectedCancelPreset(reason);
                        if (cancelError) setCancelError('');
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs transition-colors ${
                        active
                          ? 'border-rose-500 bg-rose-50/60 text-slate-900 font-semibold'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="cancelPreset"
                        checked={active}
                        onChange={() => {}}
                        className="text-rose-600 focus:ring-rose-500"
                      />
                      <span>{reason}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                {selectedCancelPreset ===
                CANCEL_PRESET_REASONS[CANCEL_PRESET_REASONS.length - 1]
                  ? 'Nhập chi tiết lý do hủy đơn (Bắt buộc) *'
                  : 'Ghi chú chi tiết thêm cho kỹ thuật viên (Tùy chọn)'}
              </label>
              <textarea
                rows={3}
                value={customCancelReason}
                onChange={(e) => {
                  setCustomCancelReason(e.target.value);
                  if (cancelError) setCancelError('');
                }}
                placeholder="Nhập cụ thể lý do để RADIX cải thiện dịch vụ hoặc hỗ trợ đặt lại lịch..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:bg-white focus:border-rose-500 outline-none resize-none"
              />
              {cancelError && (
                <p className="text-xs text-rose-600 font-medium mt-1.5">
                  {cancelError}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCancelOrderTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Giữ lại đơn
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Xác nhận hủy đơn
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* MODAL GỬI KHIẾU NẠI / YÊU CẦU BẢO HÀNH */}
      <Modal
        isOpen={!!disputeOrderTarget}
        onClose={() => setDisputeOrderTarget(null)}
        title="Yêu cầu Bảo hành / Báo cáo sự cố lên Ban Quản trị"
        maxWidth="max-w-md"
      >
        {disputeOrderTarget && (
          <form onSubmit={handleDisputeSubmit} className="space-y-4">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
              Đơn hàng <strong>#{disputeOrderTarget.orderNumber}</strong> · Kỹ thuật viên phụ trách:{' '}
              <strong>{disputeOrderTarget.technicianName || 'Đang điều phối'}</strong>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Nhóm vấn đề cần hỗ trợ *
              </label>
              <select
                value={disputeIssueType}
                onChange={(e) => setDisputeIssueType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
              >
                <option value="Phản ánh chất lượng sửa chữa & bảo hành">
                  Kích hoạt bảo hành 30 ngày (Tái phát lỗi kỹ thuật cũ)
                </option>
                <option value="Khiếu nại phát sinh chi phí linh kiện">
                  Khiếu nại phát sinh chi phí linh kiện / thanh toán
                </option>
                <option value="Kỹ thuật viên đến trễ so với lịch hẹn">
                  Kỹ thuật viên đến trễ so với lịch hẹn
                </option>
                <option value="Thái độ phục vụ chưa chuẩn mực">
                  Thái độ phục vụ chưa chuẩn mực
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Mô tả chi tiết tình trạng *
              </label>
              <textarea
                rows={4}
                required
                value={disputeDesc}
                onChange={(e) => setDisputeDesc(e.target.value)}
                placeholder="Nêu rõ hiện tượng thiết bị hoặc chênh lệch hóa đơn để Admin điều phối kỹ thuật viên bảo hành miễn phí..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:bg-white focus:border-blue-600 outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDisputeOrderTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Gửi yêu cầu lên Admin
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
