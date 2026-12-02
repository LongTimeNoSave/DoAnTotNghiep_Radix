import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { OrderStatusBadge } from '../../components/common/StatusBadge';
import { RatingStars } from '../../components/common/RatingStars';
import { Modal } from '../../components/common/Modal';
import { DirectChatModal } from './DirectChatModal';
import {
  MessageSquare,
  Star,
  CheckCircle,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  ShieldCheck,
  Plus,
  Heart,
  XCircle
} from 'lucide-react';

const CANCEL_PRESET_REASONS = [
  'Gia đình đã tự khắc phục được sự cố tại nhà',
  'Muốn thay đổi lịch hẹn hoặc địa chỉ nhận thợ',
  'Thời gian chờ kỹ thuật viên di chuyển lâu hơn dự kiến',
  'Đặt nhầm hạng mục dịch vụ sửa chữa',
  'Lý do khác (nhập chi tiết bên dưới)',
];

export const ClientOrders = () => {
  const {
    orders,
    confirmAndReviewOrder,
    cancelOrder,
    createDispute,
    isFavoriteTech,
    toggleFavoriteTech
  } = useApp();
  const { currentUser, role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filterStatus, setFilterStatus] = useState('all'); // all | ongoing | finished | cancelled
  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [reviewOrderTarget, setReviewOrderTarget] = useState(null);
  const [disputeOrderTarget, setDisputeOrderTarget] = useState(null);
  const [disputeIssueType, setDisputeIssueType] = useState('Khiếu nại phát sinh chi phí linh kiện');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [cancelOrderTarget, setCancelOrderTarget] = useState(null);
  const [selectedCancelPreset, setSelectedCancelPreset] = useState(CANCEL_PRESET_REASONS[0]);
  const [customCancelReason, setCustomCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [clientToast, setClientToast] = useState('');

  // Tự động mở khung Chat khi điều hướng từ Modal Ghép thợ tự động (?chat=<orderId>)
  useEffect(() => {
    const chatOrderId = searchParams.get('chat');
    if (!chatOrderId) return;
    const found = orders.find((o) => String(o.id) === String(chatOrderId));
    if (found) {
      setActiveChatOrder(found);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('chat');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, orders, setSearchParams]);

  // Form đánh giá
  const [ratingScore, setRatingScore] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Chỉ lấy các đơn thuộc về Khách hàng đang đăng nhập (Admin xem được toàn bộ khi kiểm thử)
  const myOrders = orders.filter((ord) => {
    if (role === 'admin') return true;
    if (!currentUser) return false;
    return (
      String(ord.customerId) === String(currentUser.id) ||
      ord.customerName === currentUser.fullName
    );
  });

  // Lọc đơn hàng theo tab trạng thái
  const filteredOrders = myOrders.filter((ord) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'ongoing') {
      return ['pending', 'accepted', 'in_progress', 'completed'].includes(ord.status);
    }
    if (filterStatus === 'finished') return ord.status === 'finished';
    if (filterStatus === 'cancelled') return ord.status === 'cancelled';
    return true;
  });

  const handleOpenReviewModal = (ord) => {
    setReviewOrderTarget(ord);
    setRatingScore(5);
    setReviewComment('');
  };

  const handleQuickConfirmWithoutReview = () => {
    if (!reviewOrderTarget) return;
    confirmAndReviewOrder(reviewOrderTarget.id, null, '', true);
    const ordNo = reviewOrderTarget.orderNumber;
    setReviewOrderTarget(null);
    setClientToast(
      `Đã nghiệm thu đơn #${ordNo} và kích hoạt Bảo hành điện tử 30 ngày! Bạn có thể đánh giá sao bất kỳ lúc nào.`
    );
    setTimeout(() => setClientToast(''), 5000);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewOrderTarget) return;

    confirmAndReviewOrder(
      reviewOrderTarget.id,
      ratingScore,
      reviewComment.trim() ||
        'Kỹ thuật viên làm việc cẩn thận, xử lý dứt điểm sự cố và hướng dẫn sử dụng thiết bị chu đáo.',
      false
    );

    setReviewOrderTarget(null);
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
    setClientToast(
      `Đã hủy đơn hàng #${cancelledNo}. Lý do hủy đã được ghi nhận và thông báo cho kỹ thuật viên.`
    );
    setTimeout(() => setClientToast(''), 5000);
  };

  const handleOpenDisputeModal = (ord) => {
    setDisputeOrderTarget(ord);
    setDisputeIssueType('Khiếu nại phát sinh chi phí linh kiện');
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
    setClientToast(
      `Đã gửi yêu cầu hỗ trợ / khiếu nại mã #${created.id} lên Ban Quản trị RADIX. Admin sẽ đối soát và phản hồi sớm nhất!`
    );
    setTimeout(() => setClientToast(''), 5000);
  };

  // Helper tính bước tiến trình (1 -> 5)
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Theo dõi đơn hàng &amp; Lịch sử sửa chữa
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Cập nhật tiến độ theo thời gian thực từ lúc thợ nhận đơn đến khi nghiệm thu và kích hoạt bảo hành.
          </p>
        </div>

        <Link
          to="/matching"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Đặt đơn sửa chữa mới</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => setFilterStatus('all')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap ${
            filterStatus === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Tất cả ({myOrders.length})
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('ongoing')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            filterStatus === 'ongoing'
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Đang thực hiện ({myOrders.filter(o => ['pending', 'accepted', 'in_progress', 'completed'].includes(o.status)).length})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('finished')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            filterStatus === 'finished'
              ? 'bg-emerald-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Hoàn tất ({myOrders.filter(o => o.status === 'finished').length})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('cancelled')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap ${
            filterStatus === 'cancelled'
              ? 'bg-slate-700 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Đã hủy ({myOrders.filter(o => o.status === 'cancelled').length})
        </button>
      </div>

      {/* Orders List */}
      {clientToast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium flex items-center gap-2.5">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{clientToast}</span>
        </div>
      )}

      <div className="space-y-5">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
            <p className="text-slate-500 text-sm">Không có đơn hàng nào trong mục này.</p>
            <Link
              to="/matching"
              className="inline-block px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
            >
              Đặt thợ sửa chữa ngay
            </Link>
          </div>
        ) : (
          filteredOrders.map((ord) => {
            const currentStep = getStepProgress(ord.status);
            const isCancelled = ord.status === 'cancelled';

            return (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-5"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        #{ord.orderNumber}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-semibold text-blue-600">{ord.categoryName}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{ord.serviceTitle}</h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={ord.status} />
                    <span className="text-xs text-slate-400">
                      {new Date(ord.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                </div>

                {/* REAL-TIME PROGRESS TRACKER (5 STEPS) */}
                {!isCancelled && (
                  <div className="py-2">
                    <div className="grid grid-cols-5 text-center text-xs">
                      {[
                        { step: 1, label: 'Chờ nhận' },
                        { step: 2, label: 'Đã nhận đơn' },
                        { step: 3, label: 'Đang sửa' },
                        { step: 4, label: 'Chờ nghiệm thu' },
                        { step: 5, label: 'Hoàn tất & Bảo hành' }
                      ].map((s) => {
                        const isDone = currentStep >= s.step;
                        const isCurrent = currentStep === s.step;

                        return (
                          <div key={s.step} className="flex flex-col items-center relative">
                            {/* Connector line with smooth animated fill */}
                            {s.step < 5 && (
                              <div className="absolute top-3.5 left-1/2 w-full h-1 bg-slate-200 -z-0 overflow-hidden">
                                <div
                                  className={`w-full h-full bg-blue-600 origin-left transition-transform duration-500 ease-out ${
                                    currentStep > s.step ? 'scale-x-100' : 'scale-x-0'
                                  }`}
                                />
                              </div>
                            )}

                            {/* Node */}
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs relative z-10 transition-colors duration-300 ${
                                isDone
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-slate-200 text-slate-500'
                              } ${isCurrent ? 'radix-step-current' : ''}`}
                            >
                              {s.step}
                            </div>
                            <span
                              className={`mt-2 text-[11px] font-medium leading-tight ${
                                isCurrent
                                  ? 'text-blue-700 font-bold'
                                  : isDone
                                  ? 'text-slate-800'
                                  : 'text-slate-400'
                              }`}
                            >
                              {s.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {/* Left: Info */}
                  <div className="md:col-span-8 space-y-2">
                    <p className="text-slate-600 leading-relaxed">
                      <strong>Mô tả sự cố:</strong> {ord.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{ord.customerAddress}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-700">
                      <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Thời gian hẹn: <strong>{ord.scheduledTime}</strong></span>
                    </div>
                  </div>

                  {/* Right: Thợ & Giá */}
                  <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-slate-200/80 pt-3 md:pt-0 md:pl-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block uppercase font-medium">Kỹ thuật viên phụ trách</span>
                      {ord.technicianName ? (
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <div className="flex items-center gap-2">
                            <img
                              src={ord.technicianAvatar}
                              alt={ord.technicianName}
                              className="w-8 h-8 rounded-full object-cover border border-slate-200"
                            />
                            <div>
                              <strong className="text-slate-900 block font-semibold">{ord.technicianName}</strong>
                              <span className="text-[11px] text-slate-500">{ord.technicianPhone}</span>
                            </div>
                          </div>
                          {ord.technicianId && (
                            <button
                              type="button"
                              onClick={() => toggleFavoriteTech(ord.technicianId)}
                              title={isFavoriteTech(ord.technicianId) ? 'Đã lưu thợ yêu thích' : 'Lưu thợ yêu thích'}
                              className={`px-2 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-colors flex-shrink-0 ${
                                isFavoriteTech(ord.technicianId)
                                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                                  : 'bg-white border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200'
                              }`}
                            >
                              <Heart className={`w-3 h-3 ${isFavoriteTech(ord.technicianId) ? 'fill-rose-500' : ''}`} />
                              <span>{isFavoriteTech(ord.technicianId) ? 'Đã lưu' : 'Lưu thợ'}</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 font-medium mt-1 block">
                          Đang chờ kỹ thuật viên tiếp nhận...
                        </span>
                      )}
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-200/60 space-y-1">
                      <div className="flex items-baseline justify-between">
                        <span className="text-slate-500 text-[11px]">Chi phí dịch vụ:</span>
                        <strong className="font-mono text-sm text-blue-600 font-bold">
                          {ord.finalPrice
                            ? `${ord.finalPrice.toLocaleString('vi-VN')} đ`
                            : ord.estimatedPrice}
                        </strong>
                      </div>
                      {ord.priceNote && (
                        <p className="text-[11px] text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                          <strong>Kê khai vật tư:</strong> {ord.priceNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Cancelled Reason Banner */}
                {isCancelled && (
                  <div className="p-3.5 bg-rose-50/70 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs">
                    <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="font-semibold text-rose-900 block">
                        Đơn hàng đã hủy bởi Khách hàng
                      </span>
                      <p className="text-rose-800">
                        <strong>Lý do:</strong>{' '}
                        {ord.cancelReason || 'Khách hàng thay đổi nhu cầu sửa chữa.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Review result if finished */}
                {ord.status === 'finished' && ord.rating && (
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-emerald-900">Đánh giá của bạn:</span>
                        <RatingStars rating={ord.rating} size="xs" />
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Bảo hành điện tử 30 ngày (Kích hoạt)
                      </span>
                    </div>
                    <p className="text-emerald-800 italic">"{ord.reviewComment}"</p>
                  </div>
                )}

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {['pending', 'accepted'].includes(ord.status) && (
                      <button
                        type="button"
                        onClick={() => handleOpenCancelModal(ord)}
                        className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Hủy đơn hàng</span>
                      </button>
                    )}

                    {['in_progress', 'completed', 'finished'].includes(ord.status) && (
                      <button
                        type="button"
                        onClick={() => handleOpenDisputeModal(ord)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-800 text-slate-600 text-xs font-medium transition-colors flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span>Báo cáo sự cố / Khiếu nại</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Nút Chat trực tiếp */}
                    {ord.technicianId && ord.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => setActiveChatOrder(ord)}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-4 h-4 text-blue-600" />
                        <span>Chat với thợ</span>
                      </button>
                    )}

                    {/* NÚT NGHIỆM THU & ĐÁNH GIÁ (KHI THỢ BÁO COMPLETED HOẶC ĐÃ FINISHED MÀ CHƯA CHẤM SAO) */}
                    {ord.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleOpenReviewModal(ord)}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5"
                      >
                        <Star className="w-4 h-4 fill-white" />
                        <span>Nghiệm thu &amp; Kích hoạt Bảo hành</span>
                      </button>
                    )}

                    {ord.status === 'finished' && !ord.rating && (
                      <button
                        type="button"
                        onClick={() => handleOpenReviewModal(ord)}
                        className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-xs transition-colors flex items-center gap-1.5"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>Đánh giá thợ (1–5★)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL CHAT TRỰC TIẾP */}
      <DirectChatModal
        isOpen={!!activeChatOrder}
        onClose={() => setActiveChatOrder(null)}
        order={activeChatOrder}
      />

      {/* MODAL ĐÁNH GIÁ THỢ SAU NGHIỆM THU */}
      <Modal
        isOpen={!!reviewOrderTarget}
        onClose={() => setReviewOrderTarget(null)}
        title="Nghiệm thu công việc & Đánh giá dịch vụ"
        maxWidth="max-w-md"
      >
        {reviewOrderTarget && (
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-900 leading-relaxed">
              Bạn đang nghiệm thu đơn hàng <strong>#{reviewOrderTarget.orderNumber}</strong> do kỹ thuật viên <strong>{reviewOrderTarget.technicianName}</strong> thực hiện.
            </div>

            <div className="text-center py-2 space-y-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
                Chất lượng dịch vụ &amp; Tay nghề thợ (1 - 5 sao)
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
                {ratingScore === 5 ? 'Tuyệt vời (5/5 sao)' : ratingScore === 4 ? 'Hài lòng (4/5 sao)' : ratingScore === 3 ? 'Bình thường (3/5 sao)' : 'Cần cải thiện'}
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
                placeholder="Ví dụ: Thợ đúng giờ, tác phong chuyên nghiệp, thay linh kiện chính hãng và dọn dẹp sạch sẽ..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:bg-white focus:border-blue-600 outline-none resize-none"
              ></textarea>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2 text-xs text-slate-600">
              <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>Kích hoạt tự động phiếu bảo hành điện tử 30 ngày cho dịch vụ này.</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {reviewOrderTarget.status === 'completed' ? (
                <button
                  type="button"
                  onClick={handleQuickConfirmWithoutReview}
                  className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold transition-colors"
                >
                  Nghiệm thu nhanh (Đánh giá sau)
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewOrderTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm"
                >
                  Gửi đánh giá &amp; Hoàn tất
                </button>
              </div>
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

      {/* MODAL GỬI KHIẾU NẠI / BÁO CÁO SỰ CỐ ĐƠN HÀNG */}
      <Modal
        isOpen={!!disputeOrderTarget}
        onClose={() => setDisputeOrderTarget(null)}
        title="Báo cáo sự cố & Gửi khiếu nại lên Ban Quản trị"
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
                Nhóm vấn đề cần phản ánh *
              </label>
              <select
                value={disputeIssueType}
                onChange={(e) => setDisputeIssueType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
              >
                <option value="Khiếu nại phát sinh chi phí linh kiện">
                  Khiếu nại phát sinh chi phí linh kiện
                </option>
                <option value="Phản ánh chất lượng sửa chữa & bảo hành">
                  Phản ánh chất lượng sửa chữa &amp; bảo hành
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
                Mô tả chi tiết sự việc *
              </label>
              <textarea
                rows={4}
                required
                value={disputeDesc}
                onChange={(e) => setDisputeDesc(e.target.value)}
                placeholder="Nêu rõ tình huống phát sinh, chênh lệch chi phí hoặc hiện tượng lỗi tái phát để Admin đối soát nhanh nhất..."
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
                Gửi khiếu nại cho Admin
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
