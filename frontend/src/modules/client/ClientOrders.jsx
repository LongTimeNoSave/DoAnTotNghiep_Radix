import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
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
  Heart
} from 'lucide-react';

export const ClientOrders = () => {
  const { orders, confirmAndReviewOrder, cancelOrder, isFavoriteTech, toggleFavoriteTech } = useApp();

  const [filterStatus, setFilterStatus] = useState('all'); // all | ongoing | finished | cancelled
  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [reviewOrderTarget, setReviewOrderTarget] = useState(null);

  // Form đánh giá
  const [ratingScore, setRatingScore] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Lọc đơn hàng
  const filteredOrders = orders.filter(ord => {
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

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewOrderTarget) return;

    confirmAndReviewOrder(
      reviewOrderTarget.id,
      ratingScore,
      reviewComment || 'Kỹ thuật viên làm việc cẩn thận, xử lý dứt điểm sự cố và hướng dẫn sử dụng thiết bị chu đáo.'
    );

    setReviewOrderTarget(null);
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
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
            Theo dõi đơn hàng &amp; Lịch sử sửa chữa
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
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
              ? 'bg-zinc-900 text-white'
              : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
          }`}
        >
          Tất cả ({orders.length})
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('ongoing')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            filterStatus === 'ongoing'
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Đang thực hiện ({orders.filter(o => ['pending', 'accepted', 'in_progress', 'completed'].includes(o.status)).length})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('finished')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            filterStatus === 'finished'
              ? 'bg-emerald-600 text-white'
              : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
          }`}
        >
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Hoàn tất &amp; Đã đánh giá ({orders.filter(o => o.status === 'finished').length})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('cancelled')}
          className={`px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap ${
            filterStatus === 'cancelled'
              ? 'bg-zinc-700 text-white'
              : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
          }`}
        >
          Đã hủy ({orders.filter(o => o.status === 'cancelled').length})
        </button>
      </div>

      {/* Orders List */}
      <div className="space-y-5">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-zinc-200 space-y-3">
            <p className="text-zinc-500 text-sm">Không có đơn hàng nào trong mục này.</p>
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
                className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 shadow-2xs space-y-5"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-zinc-900">
                        #{ord.orderNumber}
                      </span>
                      <span className="text-zinc-300">•</span>
                      <span className="text-xs font-semibold text-blue-600">{ord.categoryName}</span>
                    </div>
                    <h3 className="text-base font-bold text-zinc-900 mt-1">{ord.serviceTitle}</h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={ord.status} />
                    <span className="text-xs text-zinc-400">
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
                            {/* Connector line */}
                            {s.step < 5 && (
                              <div
                                className={`absolute top-3.5 left-1/2 w-full h-1 -z-0 ${
                                  currentStep > s.step ? 'bg-blue-600' : 'bg-zinc-200'
                                }`}
                              ></div>
                            )}

                            {/* Node */}
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs relative z-10 ${
                                isDone
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-zinc-200 text-zinc-500'
                              } ${isCurrent ? 'ring-4 ring-blue-100' : ''}`}
                            >
                              {s.step}
                            </div>
                            <span
                              className={`mt-2 text-[11px] font-medium leading-tight ${
                                isCurrent
                                  ? 'text-blue-700 font-bold'
                                  : isDone
                                  ? 'text-zinc-800'
                                  : 'text-zinc-400'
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
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                  {/* Left: Info */}
                  <div className="md:col-span-8 space-y-2">
                    <p className="text-zinc-600 leading-relaxed">
                      <strong>Mô tả sự cố:</strong> {ord.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-zinc-600">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                      <span>{ord.customerAddress}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-700">
                      <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Thời gian hẹn: <strong>{ord.scheduledTime}</strong></span>
                    </div>
                  </div>

                  {/* Right: Thợ & Giá */}
                  <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-zinc-200/80 pt-3 md:pt-0 md:pl-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] text-zinc-400 block uppercase font-medium">Kỹ thuật viên phụ trách</span>
                      {ord.technicianName ? (
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <div className="flex items-center gap-2">
                            <img
                              src={ord.technicianAvatar}
                              alt={ord.technicianName}
                              className="w-8 h-8 rounded-full object-cover border border-zinc-200"
                            />
                            <div>
                              <strong className="text-zinc-900 block font-semibold">{ord.technicianName}</strong>
                              <span className="text-[11px] text-zinc-500">{ord.technicianPhone}</span>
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
                                  : 'bg-white border-zinc-200 text-zinc-500 hover:text-rose-600 hover:border-rose-200'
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

                    <div className="mt-3 pt-2 border-t border-zinc-200/60 flex items-baseline justify-between">
                      <span className="text-zinc-500 text-[11px]">Chi phí dịch vụ:</span>
                      <strong className="font-mono text-sm text-blue-600 font-bold">
                        {ord.finalPrice
                          ? `${ord.finalPrice.toLocaleString('vi-VN')} đ`
                          : ord.estimatedPrice}
                      </strong>
                    </div>
                  </div>
                </div>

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
                  <div>
                    {ord.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => cancelOrder(ord.id)}
                        className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-rose-50 hover:text-rose-600 text-zinc-600 text-xs font-medium transition-colors"
                      >
                        Hủy yêu cầu này
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Nút Chat trực tiếp */}
                    {ord.technicianId && ord.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => setActiveChatOrder(ord)}
                        className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold text-xs transition-colors flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-4 h-4 text-blue-600" />
                        <span>Chat với thợ</span>
                      </button>
                    )}

                    {/* NÚT NGHIỆM THU & ĐÁNH GIÁ (KHI THỢ BÁO COMPLETED) */}
                    {ord.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleOpenReviewModal(ord)}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5 animate-pulse"
                      >
                        <Star className="w-4 h-4 fill-white" />
                        <span>Xác nhận hoàn tất &amp; Đánh giá thợ</span>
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
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide">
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
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                Nhận xét thực tế sau khi sửa
              </label>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Ví dụ: Thợ đúng giờ, tác phong chuyên nghiệp, thay linh kiện chính hãng và dọn dẹp sạch sẽ..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-xs text-zinc-900 focus:bg-white focus:border-blue-600 outline-none resize-none"
              ></textarea>
            </div>

            <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center gap-2 text-xs text-zinc-600">
              <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>Kích hoạt tự động phiếu bảo hành điện tử 30 ngày cho dịch vụ này.</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewOrderTarget(null)}
                className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Gửi đánh giá &amp; Hoàn tất
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
