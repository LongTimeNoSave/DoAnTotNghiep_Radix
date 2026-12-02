import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { OrderStatusBadge, AvailabilityBadge, ApprovalStatusBadge } from '../../components/common/StatusBadge';
import { DirectChatModal } from '../client/DirectChatModal';
import { Modal } from '../../components/common/Modal';
import {
  Wrench,
  Star,
  CheckCircle,
  TrendingUp,
  DollarSign,
  Power,
  MapPin,
  Clock,
  Phone,
  MessageSquare,
  AlertTriangle,
  Play,
  CheckCircle2
} from 'lucide-react';

export const WorkerDashboard = () => {
  const {
    categories,
    technicians,
    orders,
    acceptOrder,
    declineOrder,
    startOrder,
    completeOrder,
    toggleTechnicianAvailability
  } = useApp();
  const { currentUser } = useAuth();

  // Tìm đúng hồ sơ thợ tương ứng với user hiện tại (không lấy nhầm tech-1 khi thợ mới đăng ký)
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
          avatar:
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        });

  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [completeOrderTarget, setCompleteOrderTarget] = useState(null);
  const [actualPriceInput, setActualPriceInput] = useState(250000);
  const [priceNoteInput, setPriceNoteInput] = useState('');
  const [priceNoteError, setPriceNoteError] = useState('');
  const [workerNotice, setWorkerNotice] = useState('');

  const [isCompleting, setIsCompleting] = useState(false);
  const [workerSuccess, setWorkerSuccess] = useState('');

  const isMyAssignedOrder = (o) =>
    o.technicianId === myProfile.id ||
    (myProfile.userId && o.technicianId === myProfile.userId) ||
    (o.technicianName && o.technicianName === myProfile.fullName);

  // Đơn chờ nhận: lọc đúng chuyên môn của thợ & chưa bị thợ này từ chối
  const pendingOrders = orders.filter(
    (o) =>
      o.status === 'pending' &&
      (!o.technicianId || isMyAssignedOrder(o)) &&
      (!o.categoryCode || myProfile.categoryCodes?.includes(o.categoryCode)) &&
      !o.declinedByTechIds?.includes(myProfile.id)
  );

  // Đơn đang thực hiện: `accepted`, `in_progress`, `completed`
  const activeOrders = orders.filter(
    (o) =>
      isMyAssignedOrder(o) &&
      ['accepted', 'in_progress', 'completed'].includes(o.status)
  );

  // Lịch sử hoàn tất hoặc bị hủy: `finished`, `cancelled`
  const finishedOrders = orders.filter(
    (o) =>
      isMyAssignedOrder(o) &&
      ['finished', 'cancelled'].includes(o.status)
  );

  const handleToggleWork = () => {
    toggleTechnicianAvailability(myProfile.id);
  };

  const handleOpenCompleteModal = (ord) => {
    setCompleteOrderTarget(ord);
    setActualPriceInput(ord.finalPrice || 300000);
    setPriceNoteInput(ord.priceNote || '');
    setPriceNoteError('');
  };

  const targetOrderCategory = categories.find(
    (c) => c.code === completeOrderTarget?.categoryCode
  );
  const isOverPriceCeiling =
    targetOrderCategory &&
    Number(actualPriceInput) > Number(targetOrderCategory.maxPrice);

  const handleConfirmComplete = async (e) => {
    e.preventDefault();
    if (!completeOrderTarget) return;

    const numericPrice = Number(actualPriceInput);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setPriceNoteError('Vui lòng nhập số tiền nghiệm thu hợp lệ (VNĐ).');
      return;
    }

    if (isOverPriceCeiling && priceNoteInput.trim().length < 5) {
      setPriceNoteError(
        `Chi phí vượt trần giá niêm yết tối đa (${targetOrderCategory.maxPrice.toLocaleString(
          'vi-VN'
        )} đ). Bắt buộc ghi rõ linh kiện/vật tư phát sinh đã được khách đồng ý.`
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
      setPriceNoteError(res.error || 'Không thể gửi báo cáo hoàn thành, vui lòng thử lại.');
      return;
    }

    const ordNum = completeOrderTarget.orderNumber;
    setCompleteOrderTarget(null);
    setWorkerSuccess(
      `Đã báo cáo hoàn thành công việc & gửi báo giá ${numericPrice.toLocaleString(
        'vi-VN'
      )} đ cho đơn #${ordNum}!`
    );
    setTimeout(() => setWorkerSuccess(''), 4500);
  };

  const handleDeclineOrder = (ord) => {
    declineOrder(ord.id, myProfile.id);
    setWorkerNotice(
      `Đã bỏ qua đơn #${ord.orderNumber}. Hệ thống đã chuyển đơn cho kỹ thuật viên kế tiếp (Tỷ lệ nhận việc -2%).`
    );
    setTimeout(() => setWorkerNotice(''), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner: Thợ Profile & NÚT GẠT BẬT/TẮT NHẬN VIỆC */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={myProfile.avatar}
              alt={myProfile.fullName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200"
            />
            {myProfile.isAvailable && (
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white"></span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">{myProfile.fullName}</h1>
              <ApprovalStatusBadge status={myProfile.approvalStatus} />
            </div>
            <p className="text-xs text-blue-600 font-semibold">{myProfile.specialty}</p>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
              <span>Khu vực: <strong>{myProfile.operatingAreas?.join(', ')}</strong></span>
            </div>
          </div>
        </div>

        {/* NÚT TOGGLE BẬT/TẮT NHẬN VIỆC NỔI BẬT (Teal #0D9488 Stitch System) */}
        <div className="flex items-center gap-4 bg-teal-50/60 p-3.5 rounded-2xl border border-teal-200/80 self-start md:self-auto">
          <div className="text-right">
            <span className="text-xs font-bold text-slate-900 block">
              {myProfile.isAvailable ? 'ĐANG SẴN SÀNG NHẬN ĐƠN' : 'TẠM NGHỈ NHẬN VIỆC'}
            </span>
            <span className="text-[11px] text-slate-500">
              {myProfile.isAvailable ? 'Radar đang ghép đơn quanh Đà Nẵng' : 'Bật lại để nhận việc'}
            </span>
          </div>

          <button
            type="button"
            aria-label={myProfile.isAvailable ? 'Tắt nhận việc' : 'Bật nhận việc'}
            onClick={handleToggleWork}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer ${
              myProfile.isAvailable ? 'bg-teal-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-200 ease-in-out flex items-center justify-center ${
                myProfile.isAvailable ? 'translate-x-6' : 'translate-x-0'
              }`}
            >
              <Power className={`w-3.5 h-3.5 ${myProfile.isAvailable ? 'text-teal-600' : 'text-slate-400'}`} />
            </div>
          </button>
        </div>
      </div>

      {/* 4 STATS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Điểm uy tín</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black font-mono text-slate-900">{myProfile.rating}</span>
            <span className="text-xs text-slate-500">/ 5.0 ({myProfile.reviewsCount} lượt)</span>
          </div>
          <p className="text-[11px] text-emerald-600 mt-1">Đánh giá xuất sắc</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Tỷ lệ nhận việc</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black font-mono text-emerald-600">{myProfile.acceptanceRate}%</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Đạt chỉ tiêu sàn</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Số đơn hoàn thành</span>
            <CheckCircle className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black font-mono text-slate-900">{myProfile.completedJobs}</span>
            <span className="text-xs text-slate-500">đơn</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Tỷ lệ hài lòng 99%</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Thu nhập ước tính</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-xl font-black font-mono text-emerald-700">
              {(myProfile.estimatedEarnings || 32500000).toLocaleString('vi-VN')}
            </span>
            <span className="text-xs text-slate-500">đ</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Chu kỳ tháng hiện tại</p>
        </div>
      </div>

      {/* SECTION 1: YÊU CẦU MỚI ĐƯỢC HỆ THỐNG ĐỀ XUẤT (PENDING ORDERS) */}
      <div className="space-y-4">
        {workerNotice && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>{workerNotice}</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>Yêu cầu sửa chữa mới trong khu vực</span>
            <span className="text-xs font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              {pendingOrders.length} đơn chờ
            </span>
          </h2>
          <span className="text-xs text-slate-500 hidden sm:inline">Tự động làm mới theo GPS</span>
        </div>

        {pendingOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500 text-xs">
            Hiện không có đơn mới chờ nhận trong khu vực của bạn. Vui lòng giữ nút "Sẵn sàng nhận việc" bật để nhận thông báo tức thì.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm space-y-4 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 px-3 py-1 bg-amber-500 text-white text-[10px] font-bold rounded-bl-xl uppercase tracking-wider">
                  Mới nhận
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-slate-900">#{ord.orderNumber}</span>
                    <span>•</span>
                    <span className="font-semibold text-blue-600">{ord.categoryName}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{ord.serviceTitle}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ord.description}</p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{ord.customerAddress}</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-700">
                    <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Thời gian: <strong>{ord.scheduledTime}</strong></span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="text-slate-500">Ước tính biểu phí:</span>
                    <strong className="text-slate-900 font-mono text-sm">{ord.estimatedPrice}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => acceptOrder(ord.id, myProfile)}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs transition-colors shadow-sm text-center"
                  >
                    Chấp nhận đơn này
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeclineOrder(ord)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-semibold text-xs transition-colors"
                  >
                    Bỏ qua
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: CÁC ĐƠN ĐANG NHẬN & CẬP NHẬT TIẾN ĐỘ */}
      <div className="space-y-4">
        {workerSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{workerSuccess}</span>
          </div>
        )}

        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span>Công việc đang nhận &amp; Tiến độ thực hiện</span>
          <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
            {activeOrders.length} đơn
          </span>
        </h2>

        {activeOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500 text-xs">
            Bạn hiện chưa có công việc nào đang xử lý.
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-blue-200 p-5 sm:p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">#{ord.orderNumber}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-semibold text-blue-600">{ord.categoryName}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{ord.serviceTitle}</h3>
                  </div>
                  <OrderStatusBadge status={ord.status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2">
                    <p className="text-slate-600 leading-relaxed">
                      <strong>Chi tiết:</strong> {ord.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{ord.customerAddress}</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Khách hàng:</span>
                      <strong className="text-slate-900">{ord.customerName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Số điện thoại:</span>
                      <strong className="text-blue-600 font-mono">{ord.customerPhone}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">
                        {ord.status === 'completed' && ord.finalPrice != null
                          ? 'Chi phí đã báo nghiệm thu:'
                          : 'Khoảng giá dự kiến:'}
                      </span>
                      <strong
                        className={`font-mono ${
                          ord.status === 'completed' && ord.finalPrice != null
                            ? 'text-emerald-600'
                            : 'text-slate-900'
                        }`}
                      >
                        {ord.status === 'completed' && ord.finalPrice != null
                          ? `${ord.finalPrice.toLocaleString('vi-VN')} đ`
                          : ord.estimatedPrice}
                      </strong>
                    </div>
                    {ord.priceNote && (
                      <div className="pt-1 border-t border-slate-200/60 text-[11px] text-amber-800">
                        <strong>Ghi chú vật tư:</strong> {ord.priceNote}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Update Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveChatOrder(ord)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    <span>Mở Chat trực tiếp với khách</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {ord.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => startOrder(ord.id)}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Bắt đầu thực hiện (Đã đến nhà)</span>
                      </button>
                    )}

                    {ord.status === 'in_progress' && (
                      <button
                        type="button"
                        onClick={() => handleOpenCompleteModal(ord)}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Báo hoàn thành công việc &amp; Báo giá</span>
                      </button>
                    )}

                    {ord.status === 'completed' && (
                      <span className="text-xs text-cyan-700 font-semibold bg-cyan-50 px-3 py-1.5 rounded-xl border border-cyan-200">
                        Đang chờ khách hàng nghiệm thu và kích hoạt bảo hành...
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: LỊCH SỬ CÔNG VIỆC ĐÃ HOÀN THÀNH */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span>Lịch sử các đơn đã hoàn tất &amp; Nhận đánh giá</span>
          <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
            {finishedOrders.length}
          </span>
        </h2>

        {finishedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-slate-200 text-slate-400 text-xs">
            Chưa có đơn hàng nào hoàn tất trong phiên này.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
            {finishedOrders.map((ord) => (
              <div key={ord.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">#{ord.orderNumber}</span>
                    <span className="font-semibold text-slate-700">{ord.serviceTitle}</span>
                  </div>
                   <p className="text-slate-500 mt-0.5">Khách: {ord.customerName} • {ord.customerAddress}</p>
                  {ord.status === 'cancelled' && (
                    <p className="text-rose-700 mt-1 bg-rose-50 p-2 rounded-lg border border-rose-200">
                      <strong>Đã hủy bởi khách:</strong> {ord.cancelReason || 'Khách hàng hủy lịch hẹn.'}
                    </p>
                  )}
                  {ord.reviewComment && (
                    <p className="text-emerald-700 italic mt-1 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                      ★ {ord.rating}/5 — "{ord.reviewComment}"
                    </p>
                  )}
                </div>

                <div className="text-right flex-shrink-0">
                  {ord.status === 'cancelled' ? (
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-semibold text-[11px]">
                      Đã hủy chuyến
                    </span>
                  ) : (
                    <>
                      <span className="text-slate-400 text-[11px] block">Thanh toán hoàn tất:</span>
                      <strong className="text-sm font-mono text-emerald-600 font-bold">
                        {ord.finalPrice?.toLocaleString('vi-VN')} đ
                      </strong>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL HOÀN THÀNH CÔNG VIỆC & NHẬP GIÁ THỰC TẾ */}
      <Modal
        isOpen={!!completeOrderTarget}
        onClose={() => setCompleteOrderTarget(null)}
        title="Xác nhận hoàn thành & Nhập chi phí thực tế"
        maxWidth="max-w-md"
      >
        {completeOrderTarget && (
          <form onSubmit={handleConfirmComplete} className="space-y-4">
            <p className="text-xs text-slate-600">
              Bạn đang báo hoàn thành công việc cho đơn hàng <strong>#{completeOrderTarget.orderNumber}</strong>. Vui lòng nhập số tiền thực tế khách cần thanh toán theo đối chiếu bảng giá chuẩn:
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
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>
                    Vượt khung giá trần niêm yết ({targetOrderCategory.maxPrice.toLocaleString('vi-VN')} đ)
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
                placeholder="VD: Thay mới tụ đề Daikin chính hãng (180.000đ) + nạp bổ sung gas R32 theo thực tế đo áp kế..."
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
                {isCompleting ? 'Đang gửi...' : 'Gửi nghiệm thu cho khách'}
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
