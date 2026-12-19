import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  resolveDaNangCoords,
  resolveTechnicianCoords
} from '../../services/mockApi';
import { fetchDrivingRoute } from '../../utils/daNangGeo';
import {
  normalizeCertificatesList,
  evaluateWorkerCompliance
} from '../../utils/credentialUtils';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import { evaluateOrderAcceptConflict } from '../../utils/scheduleUtils';
import {
  OrderStatusBadge,
  ApprovalStatusBadge
} from '../../components/common/StatusBadge';
import { DirectChatModal } from '../client/DirectChatModal';
import { Modal } from '../../components/common/Modal';
import {
  Star,
  CheckCircle,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  Power,
  MapPin,
  Clock,
  Phone,
  MessageSquare,
  AlertTriangle,
  Play,
  Banknote,
  QrCode,
  Navigation,
  ShieldCheck,
  Lock,
  Radar,
  ArrowRight,
  ExternalLink,
  Check,
  Wrench,
  FileCheck2,
  Calendar
} from 'lucide-react';

/**
 * Bản đồ lộ trình thực tế từ Trạm Thợ -> Nhà Khách (Leaflet + OpenStreetMap + OSRM)
 */
const WorkerRouteMiniMap = ({ order, workerProfile }) => {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const groupRef = useRef(null);
  const [routeMeta, setRouteMeta] = useState(null);

  const custCoords = useMemo(() => {
    if (order?.latitude && order?.longitude) {
      return { lat: Number(order.latitude), lng: Number(order.longitude) };
    }
    return resolveDaNangCoords(order?.customerAddress || 'Hải Châu, Đà Nẵng');
  }, [order?.latitude, order?.longitude, order?.customerAddress]);

  const techCoords = useMemo(
    () => resolveTechnicianCoords(workerProfile),
    [workerProfile]
  );

  useEffect(() => {
    const L = window.L;
    if (!L || !mapElRef.current) return;

    if (!mapRef.current) {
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
      groupRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        groupRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const L = window.L;
    const map = mapRef.current;
    const group = groupRef.current;
    if (!L || !map || !group || !order) return;

    let cancelled = false;
    group.clearLayers();

    const techIcon = L.divIcon({
      className: 'radix-w-tech',
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:#0D9488;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(13,148,136,0.45);display:flex;align-items:center;justify-content:center;color:#fff;font-size:8px;font-weight:800;">BẠN</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
    const custIcon = L.divIcon({
      className: 'radix-w-cust',
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:#1D4ED8;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(29,78,216,0.45);display:flex;align-items:center;justify-content:center;color:#fff;font-size:8px;font-weight:800;">KHÁCH</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    L.marker([techCoords.lat, techCoords.lng], { icon: techIcon }).addTo(group);
    L.marker([custCoords.lat, custCoords.lng], { icon: custIcon }).addTo(group);

    fetchDrivingRoute(
      techCoords.lat,
      techCoords.lng,
      custCoords.lat,
      custCoords.lng
    ).then((route) => {
      if (cancelled || !mapRef.current || !groupRef.current) return;
      setRouteMeta(route);
      const poly = L.polyline(route.coordinates, {
        color: '#0D9488',
        weight: 4,
        opacity: 0.92,
        className: 'radix-route-line-animated',
      }).addTo(groupRef.current);
      mapRef.current.fitBounds(poly.getBounds(), {
        padding: [30, 30],
        maxZoom: 15,
      });
      setTimeout(() => mapRef.current?.invalidateSize(), 80);
    });

    return () => {
      cancelled = true;
    };
  }, [order?.id, custCoords.lat, custCoords.lng, techCoords.lat, techCoords.lng]);

  const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${custCoords.lat},${custCoords.lng}`;

  return (
    <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
      <div ref={mapElRef} className="w-full h-48 z-0" />
      <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-700 min-w-0">
          <Navigation className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
          <span className="truncate font-medium">{order.customerAddress}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {routeMeta && (
            <span className="font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md text-[11px]">
              {routeMeta.distanceKm} km · ~{routeMeta.durationMin} phút
            </span>
          )}
          <a
            href={gmapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold transition-colors"
          >
            <span>Chỉ đường</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

export const WorkerDashboard = () => {
  const {
    categories,
    technicians,
    orders,
    acceptOrder,
    declineOrder,
    startOrder,
    completeOrder,
    toggleTechnicianAvailability,
    getUnreadChatCount
  } = useApp();
  const { currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Tìm đúng hồ sơ thợ tương ứng với user hiện tại
  const myProfile =
    technicians.find(
      (t) =>
        currentUser?.id && (t.id === currentUser.id || t.userId === currentUser.id)
    ) ||
    (currentUser?.username === 'vantuan_tech' || currentUser?.id === 'usr-worker-1'
      ? technicians.find((t) => t.id === 'tech-1') || technicians[0]
      : {
          id: currentUser?.id || 'tech-new',
          userId: currentUser?.id || 'tech-new',
          fullName: currentUser?.fullName || 'Kỹ thuật viên mới',
          phone: currentUser?.phone || '0905 000 000',
          address: currentUser?.address || 'Quận Hải Châu, TP. Đà Nẵng',
          specialty: 'Kỹ thuật viên sửa chữa dân dụng',
          categoryCodes: ['electric'],
          operatingAreas: ['Hải Châu'],
          rating: 5.0,
          reviewsCount: 0,
          acceptanceRate: 100,
          completedJobs: 0,
          estimatedEarnings: 0,
          isAvailable: false,
          approvalStatus: 'pending',
          certificates: [],
          avatar: resolveAvatarSrc(currentUser?.avatar),
        });

  const [bottomTab, setBottomTab] = useState('incoming'); // incoming | awaiting | history
  const [activeChatOrder, setActiveChatOrder] = useState(null);

  // Mở khung chat ngay khi bấm từ thông báo Navbar / Toast (?chat=<orderId>)
  useEffect(() => {
    const chatId = searchParams.get('chat');
    if (!chatId) return;
    const target = orders.find((o) => String(o.id) === String(chatId));
    if (target) {
      setActiveChatOrder(target);
      const next = new URLSearchParams(searchParams);
      next.delete('chat');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, orders, setSearchParams]);
  const [completeOrderTarget, setCompleteOrderTarget] = useState(null);
  const [actualPriceInput, setActualPriceInput] = useState(250000);
  const [priceNoteInput, setPriceNoteInput] = useState('');
  const [priceNoteError, setPriceNoteError] = useState('');
  const [workerNotice, setWorkerNotice] = useState('');
  const [workerSuccess, setWorkerSuccess] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);

  const isMyOrder = (ord) =>
    ord.technicianId === myProfile.id ||
    (myProfile.userId && ord.technicianId === myProfile.userId);

  // 1. CA ĐANG XỬ LÝ DUY NHẤT (ưu tiên đơn in_progress -> đơn cấp tốc accepted -> lịch hẹn accepted)
  const myInFlightOrders = orders.filter(
    (ord) => isMyOrder(ord) && ['accepted', 'in_progress'].includes(ord.status)
  );
  const currentActiveOrder =
    myInFlightOrders.find((o) => o.status === 'in_progress') ||
    myInFlightOrders.find((o) => o.status === 'accepted' && o.urgency !== 'scheduled') ||
    myInFlightOrders[0] ||
    null;
  const isBusyWithJob = Boolean(currentActiveOrder);
  const hasRunningJob = myInFlightOrders.some((o) => o.status === 'in_progress');

  // Lịch hẹn sắp tới (các đơn hẹn giờ đã nhận ngoài ca đang spotlight ở trên)
  const upcomingScheduledOrders = myInFlightOrders.filter(
    (ord) =>
      ord.status === 'accepted' &&
      ord.urgency === 'scheduled' &&
      (!currentActiveOrder || ord.id !== currentActiveOrder.id)
  );

  // 2. ĐƠN MỚI CHỜ NHẬN TRONG KHU VỰC (chưa bị thợ này từ chối)
  const pendingOrders = orders.filter(
    (ord) =>
      ord.status === 'pending' &&
      !(ord.declinedByTechIds || []).includes(myProfile.id)
  );

  // 3. ĐƠN ĐÃ BÁO HOÀN THÀNH — CHỜ KHÁCH NGHIỆM THU & THANH TOÁN (thợ đã rảnh để nhận đơn mới!)
  const awaitingConfirmOrders = orders.filter(
    (ord) => isMyOrder(ord) && ord.status === 'completed'
  );

  // 4. LỊCH SỬ HOÀN TẤT & ĐÃ HỦY
  const historyOrders = orders.filter(
    (ord) => isMyOrder(ord) && ['finished', 'cancelled'].includes(ord.status)
  );

  // Đánh giá trạng thái pháp lý 3 tầng (Chuẩn NĐ 44/2016/NĐ-CP)
  const normCerts = useMemo(
    () => normalizeCertificatesList(myProfile.certificates || []),
    [myProfile.certificates]
  );
  const compliance = useMemo(
    () => evaluateWorkerCompliance(normCerts, myProfile.categoryCodes || []),
    [normCerts, myProfile.categoryCodes]
  );

  const showNotice = (msg) => {
    setWorkerNotice(msg);
    setTimeout(() => setWorkerNotice(''), 5000);
  };

  const showSuccess = (msg) => {
    setWorkerSuccess(msg);
    setTimeout(() => setWorkerSuccess(''), 5000);
  };

  const handleToggleWork = () => {
    if (isBusyWithJob) {
      showNotice(
        `Bạn đang trong ca #${currentActiveOrder.orderNumber}. Hệ thống sẽ tự động mở lại trạng thái Sẵn sàng sau khi bạn bấm Báo hoàn thành.`
      );
      return;
    }
    toggleTechnicianAvailability(myProfile.id);
  };

  const handleAcceptOrder = (ord) => {
    const check = evaluateOrderAcceptConflict(ord, myInFlightOrders);
    if (!check.allowed) {
      showNotice(check.reason);
      return;
    }
    const res = acceptOrder(ord.id, myProfile);
    if (res && res.success === false) {
      showNotice(res.error);
      return;
    }
    if (ord.urgency === 'scheduled' && isBusyWithJob) {
      showSuccess(
        `Đã nhận lịch hẹn trước #${ord.orderNumber} (${ord.scheduledTime})! Lịch đã được thêm vào mục "Lịch hẹn sắp tới".`
      );
      setBottomTab('scheduled');
    } else {
      showSuccess(
        `Đã tiếp nhận đơn #${ord.orderNumber}! Trạng thái đã tự chuyển sang Đang trong ca cho đến khi bạn báo hoàn thành.`
      );
    }
  };

  const handleStartOrder = (ord) => {
    const res = startOrder(ord.id);
    if (res && res.success === false) {
      showNotice(res.error);
      return;
    }
    showSuccess(`Đã bắt đầu thực hiện đơn #${ord.orderNumber} tại nhà khách.`);
  };

  const handleDeclineOrder = (ord) => {
    declineOrder(ord.id, myProfile.id);
    showNotice(
      `Đã bỏ qua yêu cầu #${ord.orderNumber}. Hệ thống đã cập nhật tỷ lệ nhận việc và chuyển đơn cho kỹ thuật viên kế tiếp.`
    );
  };

  const handleOpenCompleteModal = (ord) => {
    setCompleteOrderTarget(ord);
    setActualPriceInput(ord.finalPrice || 250000);
    setPriceNoteInput(ord.priceNote || '');
    setPriceNoteError('');
  };

  const targetOrderCategory = completeOrderTarget
    ? categories.find((c) => c.code === completeOrderTarget.categoryCode)
    : null;

  const isOverPriceCeiling =
    targetOrderCategory && Number(actualPriceInput) > targetOrderCategory.maxPrice;

  const handleConfirmComplete = async (e) => {
    e.preventDefault();
    if (!completeOrderTarget || isCompleting) return;

    const numericPrice = Number(actualPriceInput);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setPriceNoteError('Vui lòng nhập chi phí nghiệm thu hợp lệ (từ 0 đ trở lên).');
      return;
    }

    if (isOverPriceCeiling && priceNoteInput.trim().length < 6) {
      setPriceNoteError(
        `Chi phí vượt khung trần niêm yết (${targetOrderCategory.maxPrice.toLocaleString(
          'vi-VN'
        )} đ). Vui lòng nhập giải trình vật tư/linh kiện phát sinh (tối thiểu 6 ký tự).`
      );
      return;
    }

    setIsCompleting(true);
    const res = await completeOrder(
      completeOrderTarget.id,
      numericPrice,
      priceNoteInput.trim()
    );
    setIsCompleting(false);

    if (res && res.success === false) {
      setPriceNoteError(
        res.error || 'Không thể gửi báo cáo hoàn thành, vui lòng thử lại.'
      );
      return;
    }

    const doneOrderNo = completeOrderTarget.orderNumber;
    setCompleteOrderTarget(null);
    setPriceNoteError('');
    showSuccess(
      `Đã báo hoàn thành đơn #${doneOrderNo} (${numericPrice.toLocaleString(
        'vi-VN'
      )} đ)! Bạn đã được mở khóa trạng thái Rảnh để nhận đơn tiếp theo.`
    );
  };

  const renderPaymentBadge = (paymentMethod) => (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
        paymentMethod === 'bank_transfer'
          ? 'bg-blue-50 text-blue-700 border-blue-200'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
      }`}
    >
      {paymentMethod === 'bank_transfer' ? (
        <>
          <QrCode className="w-3 h-3" /> Khách CK VietQR
        </>
      ) : (
        <>
          <Banknote className="w-3 h-3" /> Thu tiền mặt
        </>
      )}
    </span>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-bold mb-1.5">
            <Wrench className="w-3.5 h-3.5" />
            <span>Trạm Điều phối Kỹ thuật viên · Quy tắc 1 Ca Duy Nhất</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Bàn làm việc Kỹ thuật viên
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Tập trung xử lý trọn vẹn 1 ca tại nhà khách — báo hoàn thành để tự động mở khóa nhận đơn kế tiếp.
          </p>
        </div>

        <Link
          to="/worker/profile"
          className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs transition-colors shadow-2xs flex items-center gap-2 self-start sm:self-auto"
        >
          <FileCheck2 className="w-4 h-4 text-teal-600" />
          <span>Hồ sơ Pháp lý &amp; Khu vực</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
        </Link>
      </div>

      {/* TOAST NOTICES */}
      {workerNotice && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-medium flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>{workerNotice}</span>
        </div>
      )}
      {workerSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{workerSuccess}</span>
        </div>
      )}

      {/* MAIN 2-COLUMN WORKSPACE (8 COLS COCKPIT + 4 COLS STICKY STATUS & LEGAL) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= CỘT CHÍNH (8 COLS): BUỒNG LÁI 1 CA DUY NHẤT ================= */}
        <div className="lg:col-span-8 space-y-6">
          {isBusyWithJob ? (
            /* --- CHẾ ĐỘ A: ĐANG XỬ LÝ 1 CA DUY NHẤT (ACTIVE JOB COCKPIT) --- */
            <div className="bg-white rounded-3xl border-2 border-blue-600 shadow-sm overflow-hidden">
              {/* Cockpit Status Strip */}
              <div className="px-5 sm:px-6 py-3.5 bg-blue-600 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-pulse" />
                  <span>CA ĐANG THỰC HIỆN DUY NHẤT · ĐANG KHÓA NHẬN THÊM ĐƠN</span>
                </div>
                <span className="font-mono text-xs font-black bg-white/15 px-2.5 py-0.5 rounded-md">
                  #{currentActiveOrder.orderNumber}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Title + Status */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg">
                        {currentActiveOrder.categoryName}
                      </span>
                      {renderPaymentBadge(currentActiveOrder.paymentMethod)}
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-2">
                      {currentActiveOrder.serviceTitle}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {currentActiveOrder.description}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <OrderStatusBadge status={currentActiveOrder.status} />
                  </div>
                </div>

                {/* 3-Step Worker Progress Bar */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs">
                  {[
                    {
                      step: 1,
                      label: 'Đã nhận đơn',
                      done: true,
                      active: currentActiveOrder.status === 'accepted',
                    },
                    {
                      step: 2,
                      label: 'Đang sửa tại nhà',
                      done: currentActiveOrder.status === 'in_progress',
                      active: currentActiveOrder.status === 'in_progress',
                    },
                    {
                      step: 3,
                      label: 'Báo hoàn thành',
                      done: false,
                      active: false,
                    },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                        s.active
                          ? 'bg-white border-blue-500 text-blue-800 font-bold shadow-2xs'
                          : s.done
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800 font-semibold'
                          : 'bg-transparent border-transparent text-slate-400 font-medium'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center flex-shrink-0 ${
                          s.active
                            ? 'bg-blue-600 text-white'
                            : s.done
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {s.done && !s.active ? <Check className="w-3.5 h-3.5" /> : s.step}
                      </span>
                      <span className="truncate">{s.label}</span>
                    </div>
                  ))}
                </div>

                {/* Bản đồ lộ trình thực tế Trạm Thợ -> Nhà Khách */}
                <WorkerRouteMiniMap
                  order={currentActiveOrder}
                  workerProfile={myProfile}
                />

                {/* Customer Info & Pricing Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Thông tin khách hàng
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Họ tên:</span>
                      <strong className="text-slate-900">
                        {currentActiveOrder.customerName}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Điện thoại:</span>
                      <a
                        href={`tel:${(currentActiveOrder.customerPhone || '').replace(/\s+/g, '')}`}
                        className="font-mono font-bold text-blue-700 hover:underline flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" />
                        {currentActiveOrder.customerPhone}
                      </a>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Mốc hẹn:</span>
                      <strong className="text-teal-700">
                        {currentActiveOrder.scheduledTime}
                      </strong>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Biểu phí &amp; Thu hộ
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Khung niêm yết:</span>
                      <strong className="font-mono text-slate-900">
                        {currentActiveOrder.estimatedPrice}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Hình thức thu:</span>
                      {renderPaymentBadge(currentActiveOrder.paymentMethod)}
                    </div>
                    <p className="text-[11px] text-slate-500 pt-1">
                      Hoàn tất sửa chữa để tự động mở khóa nhận đơn mới.
                    </p>
                  </div>
                </div>

                {/* Primary Cockpit Action Bar */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveChatOrder(currentActiveOrder)}
                      className="relative px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 text-blue-600" />
                      <span>Chat với khách</span>
                      {getUnreadChatCount(currentActiveOrder.id) > 0 && (
                        <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow-2xs">
                          {getUnreadChatCount(currentActiveOrder.id)}
                        </span>
                      )}
                    </button>
                    <a
                      href={`tel:${(currentActiveOrder.customerPhone || '').replace(/\s+/g, '')}`}
                      className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-teal-600" />
                      <span>Gọi khách</span>
                    </a>
                  </div>

                  <div>
                    {currentActiveOrder.status === 'accepted' ? (
                      <button
                        type="button"
                        onClick={() => handleStartOrder(currentActiveOrder)}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm flex items-center gap-2"
                      >
                        <Play className="w-4 h-4" />
                        <span>Đã đến nhà — Bắt đầu sửa chữa</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenCompleteModal(currentActiveOrder)}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Báo hoàn thành &amp; Mở khóa ca mới</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* --- CHẾ ĐỘ B: ĐANG RẢNH — RADAR SẴN SÀNG NHẬN ĐƠN MỚI --- */
            <div className="bg-white rounded-3xl border border-teal-200 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                    myProfile.isAvailable
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Radar
                    className={`w-6 h-6 ${
                      myProfile.isAvailable ? 'animate-spin' : ''
                    }`}
                    style={{ animationDuration: '6s' }}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-slate-900">
                      {myProfile.isAvailable
                        ? 'Đang trực tuyến — Sẵn sàng nhận 1 ca mới'
                        : 'Đang tạm nghỉ nhận việc'}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {myProfile.isAvailable
                      ? `Hiện có ${pendingOrders.length} yêu cầu đang chờ tiếp nhận quanh khu vực ${myProfile.operatingAreas?.join(', ')}. Chọn 1 đơn bên dưới để bắt đầu ca.`
                      : 'Bật công tắc Sẵn sàng ở cột bên phải để xuất hiện trên Radar ghép thợ của khách hàng Đà Nẵng.'}
                  </p>
                </div>
              </div>

              {!myProfile.isAvailable && (
                <button
                  type="button"
                  onClick={handleToggleWork}
                  className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors flex-shrink-0 shadow-sm"
                >
                  Bật sẵn sàng ngay
                </button>
              )}
            </div>
          )}

          {/* ================= 4 TAB BÊN DƯỚI: ĐƠN MỚI | LỊCH HẸN | CHỜ NGHIỆM THU | LỊCH SỬ ================= */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
            {/* Tab Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setBottomTab('incoming')}
                className={`py-2.5 px-2.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  bottomTab === 'incoming'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                <span className="truncate">Đơn mới</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                    bottomTab === 'incoming'
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {pendingOrders.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBottomTab('scheduled')}
                className={`py-2.5 px-2.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  bottomTab === 'scheduled'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                <span className="truncate">Lịch hẹn sắp tới</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                    bottomTab === 'scheduled'
                      ? 'bg-white/20 text-white'
                      : 'bg-teal-100 text-teal-800'
                  }`}
                >
                  {upcomingScheduledOrders.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBottomTab('awaiting')}
                className={`py-2.5 px-2.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  bottomTab === 'awaiting'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                <span className="truncate">Chờ nghiệm thu</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                    bottomTab === 'awaiting'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {awaitingConfirmOrders.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBottomTab('history')}
                className={`py-2.5 px-2.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  bottomTab === 'history'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                <span className="truncate">Lịch sử</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                    bottomTab === 'history'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {historyOrders.length}
                </span>
              </button>
            </div>

            {/* TAB 1: ĐƠN MỚI CHỜ NHẬN (Kiểm tra xung đột từng đơn theo quy tắc đệm 2 giờ) */}
            {bottomTab === 'incoming' && (
              <div className="space-y-3.5">
                {isBusyWithJob && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>
                      <strong>Đang trong ca #{currentActiveOrder.orderNumber}:</strong> Tạm khóa nhận thêm đơn <strong>Cấp tốc</strong>. Bạn vẫn có thể nhận trước các đơn <strong>Hẹn giờ</strong> cách tối thiểu <strong>2 giờ</strong>.
                    </span>
                  </div>
                )}

                {pendingOrders.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                    Hiện chưa có đơn mới nào đang chờ nhận trong khu vực của bạn.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {pendingOrders.map((ord) => {
                      const conflict = evaluateOrderAcceptConflict(ord, myInFlightOrders);
                      const isBlocked = !conflict.allowed;
                      const isFutureScheduled = ord.urgency === 'scheduled';

                      return (
                        <div
                          key={ord.id}
                          className={`rounded-2xl p-4 border space-y-3 transition-all ${
                            isBlocked
                              ? 'bg-slate-50/70 border-slate-200 opacity-85'
                              : isFutureScheduled
                              ? 'bg-white border-teal-200 hover:border-teal-400 shadow-2xs'
                              : 'bg-white border-amber-200 hover:border-amber-400 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs">
                              <span className="font-mono font-black text-slate-900">
                                #{ord.orderNumber}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="font-semibold text-blue-600">
                                {ord.categoryName}
                              </span>
                            </div>
                            {renderPaymentBadge(ord.paymentMethod)}
                          </div>

                          <div>
                            <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                              {ord.serviceTitle}
                            </h3>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                              {ord.description}
                            </p>
                          </div>

                          <div className="space-y-1.5 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                              <span className="truncate">{ord.customerAddress}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span
                                className={`flex items-center gap-1 font-semibold ${
                                  isFutureScheduled ? 'text-teal-700' : 'text-blue-700'
                                }`}
                              >
                                {isFutureScheduled ? (
                                  <Calendar className="w-3.5 h-3.5" />
                                ) : (
                                  <Clock className="w-3.5 h-3.5" />
                                )}
                                {ord.scheduledTime}
                              </span>
                              <strong className="font-mono text-slate-900 text-xs">
                                {ord.estimatedPrice}
                              </strong>
                            </div>
                          </div>

                          {isBlocked && (
                            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                              {conflict.reason}
                            </p>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={isBlocked}
                              onClick={() => handleAcceptOrder(ord)}
                              className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 ${
                                isBlocked
                                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  : isFutureScheduled && isBusyWithJob
                                  ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-2xs'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                              }`}
                            >
                              {isBlocked ? (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Không thể nhận</span>
                                </>
                              ) : isFutureScheduled && isBusyWithJob ? (
                                <>
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>Nhận lịch hẹn trước</span>
                                </>
                              ) : (
                                <span>Chấp nhận đơn này</span>
                              )}
                            </button>

                            {!isBlocked && (
                              <button
                                type="button"
                                onClick={() => handleDeclineOrder(ord)}
                                className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-semibold text-xs transition-colors"
                              >
                                Bỏ qua
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: LỊCH HẸN SẮP TỚI ĐÃ NHẬN TRƯỚC */}
            {bottomTab === 'scheduled' && (
              <div className="space-y-3">
                {upcomingScheduledOrders.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                    Bạn chưa có lịch hẹn trước nào ngoài ca hiện tại. Các đơn Hẹn giờ không trùng khung giờ (&ge; 2 tiếng) có thể nhận trước ngay trong tab <strong>Đơn mới</strong>.
                  </div>
                ) : (
                  upcomingScheduledOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl border border-teal-200 bg-teal-50/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-black text-slate-900">
                            #{ord.orderNumber}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-bold text-[11px]">
                            <Calendar className="w-3 h-3" /> {ord.scheduledTime}
                          </span>
                          {renderPaymentBadge(ord.paymentMethod)}
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">
                          {ord.serviceTitle}
                        </h4>
                        <p className="text-slate-600 truncate">
                          Khách: <strong>{ord.customerName}</strong> ({ord.customerPhone}) · {ord.customerAddress}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveChatOrder(ord)}
                          className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                          <span>Chat</span>
                        </button>
                        <button
                          type="button"
                          disabled={hasRunningJob}
                          onClick={() => handleStartOrder(ord)}
                          title={
                            hasRunningJob
                              ? 'Hoàn thành ca đang sửa hiện tại trước khi bắt đầu lịch hẹn này'
                              : 'Bắt đầu thực hiện lịch hẹn'
                          }
                          className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors ${
                            hasRunningJob
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                          }`}
                        >
                          {hasRunningJob ? (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span>Chờ xong ca hiện tại</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>Bắt đầu sửa</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: ĐƠN ĐÃ BÁO HOÀN THÀNH — CHỜ KHÁCH NGHIỆM THU */}
            {bottomTab === 'awaiting' && (
              <div className="space-y-3">
                {awaitingConfirmOrders.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                    Không có đơn hàng nào đang chờ khách hàng nghiệm thu.
                  </div>
                ) : (
                  awaitingConfirmOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl border border-teal-200 bg-teal-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-black text-slate-900">
                            #{ord.orderNumber}
                          </span>
                          <strong className="text-slate-800">{ord.serviceTitle}</strong>
                          {renderPaymentBadge(ord.paymentMethod)}
                        </div>
                        <p className="text-slate-600">
                          Khách: <strong>{ord.customerName}</strong> · {ord.customerAddress}
                        </p>
                        {ord.priceNote && (
                          <p className="text-[11px] text-amber-800">
                            <strong>Ghi chú vật tư:</strong> {ord.priceNote}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center sm:flex-col sm:items-end justify-between gap-2 flex-shrink-0">
                        <strong className="font-mono text-sm font-black text-emerald-700">
                          {(ord.finalPrice || 0).toLocaleString('vi-VN')} đ
                        </strong>
                        <button
                          type="button"
                          onClick={() => setActiveChatOrder(ord)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-[11px] flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                          <span>Nhắn khách</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: LỊCH SỬ ĐƠN HOÀN TẤT & ĐÃ HỦY */}
            {bottomTab === 'history' && (
              <div className="divide-y divide-slate-100">
                {historyOrders.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    Chưa có đơn hàng nào hoàn tất trong phiên này.
                  </div>
                ) : (
                  historyOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-slate-900">
                            #{ord.orderNumber}
                          </span>
                          <span className="font-semibold text-slate-800">
                            {ord.serviceTitle}
                          </span>
                        </div>
                        <p className="text-slate-500">
                          Khách: {ord.customerName} · {ord.customerAddress}
                        </p>
                        {ord.status === 'cancelled' && (
                          <p className="text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-200">
                            <strong>Đã hủy bởi khách:</strong>{' '}
                            {ord.cancelReason || 'Khách hàng hủy lịch hẹn.'}
                          </p>
                        )}
                        {ord.reviewComment && (
                          <p className="text-emerald-800 italic bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-100">
                            ★ {ord.rating}/5 — "{ord.reviewComment}"
                          </p>
                        )}
                      </div>

                      <div className="text-left sm:text-right flex-shrink-0">
                        {ord.status === 'cancelled' ? (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-semibold text-[11px]">
                            Đã hủy chuyến
                          </span>
                        ) : (
                          <>
                            <span className="text-slate-400 text-[11px] block">
                              {ord.paymentMethod === 'bank_transfer'
                                ? 'Đã nhận qua VietQR:'
                                : 'Đã thu tiền mặt:'}
                            </span>
                            <strong className="text-sm font-mono text-emerald-600 font-black">
                              {(ord.finalPrice || 0).toLocaleString('vi-VN')} đ
                            </strong>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* ================= CỘT PHỤ CỐ ĐỊNH (4 COLS): TRẠNG THÁI, KPI & PHÁP LÝ 3 TẦNG ================= */}
        <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-5">
          {/* 1. Thẻ Định danh Thợ & Công tắc Nhận việc */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="relative flex-shrink-0">
                <img
                  src={resolveAvatarSrc(myProfile.avatar)}
                  alt={myProfile.fullName}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-200 bg-slate-50"
                />
                <span
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                    isBusyWithJob
                      ? 'bg-blue-600'
                      : myProfile.isAvailable
                      ? 'bg-emerald-500'
                      : 'bg-slate-400'
                  }`}
                />
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-black text-slate-900 truncate">
                  {myProfile.fullName}
                </h2>
                <p className="text-xs text-blue-600 font-semibold truncate">
                  {myProfile.specialty}
                </p>
                <div className="mt-1">
                  <ApprovalStatusBadge status={myProfile.approvalStatus} />
                </div>
              </div>
            </div>

            {/* Công tắc Bật/Tắt trạng thái rảnh */}
            <div
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                isBusyWithJob
                  ? 'bg-blue-50/70 border-blue-200'
                  : myProfile.isAvailable
                  ? 'bg-teal-50/70 border-teal-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="min-w-0">
                <span className="text-xs font-extrabold text-slate-900 block">
                  {isBusyWithJob
                    ? 'ĐANG BẬN TRONG CA'
                    : myProfile.isAvailable
                    ? 'SẴN SÀNG NHẬN ĐƠN'
                    : 'TẠM NGHỈ NHẬN VIỆC'}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {isBusyWithJob
                    ? `Đang xử lý #${currentActiveOrder.orderNumber}`
                    : myProfile.isAvailable
                    ? 'Radar đang ghép đơn Đà Nẵng'
                    : 'Bật lại khi bạn sẵn sàng'}
                </span>
              </div>

              <button
                type="button"
                aria-label="Chuyển trạng thái nhận việc"
                onClick={handleToggleWork}
                className={`w-13 h-7 flex items-center rounded-full p-1 transition-colors flex-shrink-0 cursor-pointer ${
                  isBusyWithJob
                    ? 'bg-blue-500 opacity-75'
                    : myProfile.isAvailable
                    ? 'bg-teal-600'
                    : 'bg-slate-300'
                }`}
              >
                <div
                  className={`bg-white w-5 h-5 rounded-full shadow-sm transform transition-transform flex items-center justify-center ${
                    !isBusyWithJob && myProfile.isAvailable
                      ? 'translate-x-6'
                      : 'translate-x-0'
                  }`}
                >
                  {isBusyWithJob ? (
                    <Lock className="w-3 h-3 text-blue-600" />
                  ) : (
                    <Power
                      className={`w-3 h-3 ${
                        myProfile.isAvailable ? 'text-teal-600' : 'text-slate-400'
                      }`}
                    />
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* 2. 4 Chỉ số KPI gọn 2x2 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-semibold uppercase">Uy tín</span>
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>
              <div className="flex items-baseline gap-1 mt-1.5">
                <strong className="text-xl font-black font-mono text-slate-900">
                  {myProfile.rating}
                </strong>
                <span className="text-[11px] text-slate-400">/5.0</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-semibold uppercase">Nhận việc</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <strong className="text-xl font-black font-mono text-emerald-600 mt-1.5 block">
                {myProfile.acceptanceRate}%
              </strong>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-semibold uppercase">Hoàn tất</span>
                <CheckCircle className="w-4 h-4 text-blue-500" />
              </div>
              <strong className="text-xl font-black font-mono text-slate-900 mt-1.5 block">
                {myProfile.completedJobs}
              </strong>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-semibold uppercase">Thu nhập</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <strong className="text-base font-black font-mono text-emerald-700 mt-2 block truncate">
                {((myProfile.estimatedEarnings ?? 0) / 1000000).toFixed(1)} tr
              </strong>
            </div>
          </div>

          {/* 3. Thẻ Hồ sơ Pháp lý 3 Tầng (Chuẩn Nghị định 44/2016/NĐ-CP) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
                  Thẩm định Pháp lý 3 Tầng
                </h3>
              </div>
              <span className="font-mono text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                {compliance.verifiedCount}/{compliance.totalCount || 3} đạt
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium">1. CCCD gắn chip (eKYC)</span>
                <span
                  className={`font-bold text-[11px] ${
                    compliance.hasIdentity ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {compliance.hasIdentity ? '✓ Đã nộp' : 'Thiếu'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium">2. Lý lịch tư pháp số 1</span>
                <span
                  className={`font-bold text-[11px] ${
                    compliance.hasJudicial ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {compliance.hasJudicial ? '✓ Đã nộp' : 'Thiếu'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium">3. Thẻ An toàn điện Nhóm 3</span>
                <span
                  className={`font-bold text-[11px] ${
                    compliance.hasValidSafetyCard
                      ? 'text-teal-700'
                      : compliance.hasExpiredSafetyCard
                      ? 'text-amber-600'
                      : 'text-rose-600'
                  }`}
                >
                  {compliance.hasValidSafetyCard
                    ? '✓ Còn hạn'
                    : compliance.hasExpiredSafetyCard
                    ? '⚠ Quá hạn'
                    : 'Chưa có'}
                </span>
              </div>
            </div>

            <Link
              to="/worker/profile"
              className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Cập nhật chứng chỉ &amp; Khu vực</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* MODAL HOÀN THÀNH CÔNG VIỆC & NHẬP GIÁ THỰC TẾ */}
      <Modal
        isOpen={!!completeOrderTarget}
        onClose={() => setCompleteOrderTarget(null)}
        title="Báo hoàn thành công việc & Nhập chi phí thực tế"
        maxWidth="max-w-md"
      >
        {completeOrderTarget && (
          <form onSubmit={handleConfirmComplete} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn đang báo hoàn thành đơn{' '}
              <strong>#{completeOrderTarget.orderNumber}</strong>. Sau khi gửi, hệ thống sẽ tự động mở khóa trạng thái <strong>Sẵn sàng</strong> để bạn nhận đơn mới.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Chi phí nghiệm thu thực tế (VNĐ) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="any"
                value={actualPriceInput}
                onChange={(e) => {
                  setActualPriceInput(e.target.value);
                  if (priceNoteError) setPriceNoteError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base font-mono font-bold text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
              />
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {[150000, 250000, 350000, 450000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setActualPriceInput(preset);
                      setPriceNoteError('');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-colors ${
                      Number(actualPriceInput) === preset
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset.toLocaleString('vi-VN')} đ
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-400 mt-1.5 block">
                Khoảng giá niêm yết ban đầu: {completeOrderTarget.estimatedPrice}
              </span>
            </div>

            {isOverPriceCeiling && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>
                    Vượt khung giá trần niêm yết (
                    {targetOrderCategory.maxPrice.toLocaleString('vi-VN')} đ)
                  </span>
                </p>
                <p className="text-[11px] text-amber-800">
                  Theo quy chế minh bạch giá RADIX, vui lòng kê khai rõ vật tư/linh kiện thay thế phát sinh đã được khách xác nhận:
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                {isOverPriceCeiling
                  ? 'Giải trình vật tư / linh kiện phát sinh (Bắt buộc) *'
                  : 'Ghi chú hạng mục đã sửa chữa / bảo hành (Tùy chọn)'}
              </label>
              <textarea
                rows={3}
                value={priceNoteInput}
                onChange={(e) => {
                  setPriceNoteInput(e.target.value);
                  if (priceNoteError) setPriceNoteError('');
                }}
                placeholder="VD: Thay mới tụ đề Daikin chính hãng (180.000đ) + nạp bổ sung gas R32..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:bg-white focus:border-blue-600 outline-none resize-none"
              />
              {priceNoteError && (
                <p className="text-xs text-rose-600 font-medium mt-1">
                  {priceNoteError}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCompleteOrderTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={isCompleting}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition-colors shadow-sm"
              >
                {isCompleting ? 'Đang gửi...' : 'Gửi nghiệm thu & Mở khóa ca mới'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* MODAL CHAT TRỰC TIẾP */}
      <DirectChatModal
        isOpen={!!activeChatOrder}
        onClose={() => setActiveChatOrder(null)}
        order={activeChatOrder}
      />
    </div>
  );
};
