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
  const { technicians, orders, acceptOrder, startOrder, completeOrder, toggleTechnicianAvailability } = useApp();
  const { currentUser } = useAuth();

  // Tìm hồ sơ thợ tương ứng với user hiện tại (hoặc mặc định tech-1)
  const myProfile = technicians.find(t => t.userId === currentUser?.id) || technicians[0];

  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [completeOrderTarget, setCompleteOrderTarget] = useState(null);
  const [actualPriceInput, setActualPriceInput] = useState(250000);

  // Đơn chờ nhận: các đơn `pending` thuộc chuyên môn của thợ
  const pendingOrders = orders.filter(o => 
    o.status === 'pending' && (!o.technicianId || o.technicianId === myProfile.id)
  );

  // Đơn đang thực hiện: `accepted`, `in_progress`, `completed`
  const activeOrders = orders.filter(o => 
    o.technicianId === myProfile.id && ['accepted', 'in_progress', 'completed'].includes(o.status)
  );

  // Lịch sử hoàn tất: `finished`
  const finishedOrders = orders.filter(o => 
    o.technicianId === myProfile.id && o.status === 'finished'
  );

  const handleToggleWork = () => {
    toggleTechnicianAvailability(myProfile.id);
  };

  const handleOpenCompleteModal = (ord) => {
    setCompleteOrderTarget(ord);
    setActualPriceInput(ord.finalPrice || 300000);
  };

  const handleConfirmComplete = (e) => {
    e.preventDefault();
    if (!completeOrderTarget) return;
    completeOrder(completeOrderTarget.id, Number(actualPriceInput));
    setCompleteOrderTarget(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner: Thợ Profile & NÚT GẠT BẬT/TẮT NHẬN VIỆC */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={myProfile.avatar}
              alt={myProfile.fullName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-zinc-200"
            />
            {myProfile.isAvailable && (
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white"></span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-zinc-900">{myProfile.fullName}</h1>
              <ApprovalStatusBadge status={myProfile.approvalStatus} />
            </div>
            <p className="text-xs text-blue-600 font-semibold">{myProfile.specialty}</p>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
              <span>Khu vực: <strong>{myProfile.operatingAreas?.join(', ')}</strong></span>
            </div>
          </div>
        </div>

        {/* NÚT TOGGLE BẬT/TẮT NHẬN VIỆC NỔI BẬT */}
        <div className="flex items-center gap-4 bg-zinc-50 p-3.5 rounded-2xl border border-zinc-200 self-start md:self-auto">
          <div className="text-right">
            <span className="text-xs font-bold text-zinc-900 block">
              {myProfile.isAvailable ? 'ĐANG SẴN SÀNG NHẬN ĐƠN' : 'TẠM NGHỈ NHẬN VIỆC'}
            </span>
            <span className="text-[11px] text-zinc-500">
              {myProfile.isAvailable ? 'Hệ thống đang ghép đơn lân cận' : 'Bật lại để nhận việc'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleWork}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer ${
              myProfile.isAvailable ? 'bg-emerald-600' : 'bg-zinc-300'
            }`}
          >
            <div
              className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-200 ease-in-out flex items-center justify-center ${
                myProfile.isAvailable ? 'translate-x-6' : 'translate-x-0'
              }`}
            >
              <Power className={`w-3.5 h-3.5 ${myProfile.isAvailable ? 'text-emerald-600' : 'text-zinc-400'}`} />
            </div>
          </button>
        </div>
      </div>

      {/* 4 STATS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Điểm uy tín</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black font-mono text-zinc-900">{myProfile.rating}</span>
            <span className="text-xs text-zinc-500">/ 5.0 ({myProfile.reviewsCount} lượt)</span>
          </div>
          <p className="text-[11px] text-emerald-600 mt-1">Đánh giá xuất sắc</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Tỷ lệ nhận việc</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black font-mono text-emerald-600">{myProfile.acceptanceRate}%</span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">Đạt chỉ tiêu sàn</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Số đơn hoàn thành</span>
            <CheckCircle className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black font-mono text-zinc-900">{myProfile.completedJobs}</span>
            <span className="text-xs text-zinc-500">đơn</span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">Tỷ lệ hài lòng 99%</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Thu nhập ước tính</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-xl font-black font-mono text-emerald-700">
              {(myProfile.estimatedEarnings || 32500000).toLocaleString('vi-VN')}
            </span>
            <span className="text-xs text-zinc-500">đ</span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">Chu kỳ tháng hiện tại</p>
        </div>
      </div>

      {/* SECTION 1: YÊU CẦU MỚI ĐƯỢC HỆ THỐNG ĐỀ XUẤT (PENDING ORDERS) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
            <span>Yêu cầu sửa chữa mới trong khu vực</span>
            <span className="text-xs font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              {pendingOrders.length} đơn chờ
            </span>
          </h2>
          <span className="text-xs text-zinc-500 hidden sm:inline">Tự động làm mới theo GPS</span>
        </div>

        {pendingOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-zinc-200 text-zinc-500 text-xs">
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
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <span className="font-mono font-bold text-zinc-900">#{ord.orderNumber}</span>
                    <span>•</span>
                    <span className="font-semibold text-blue-600">{ord.categoryName}</span>
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 mt-1">{ord.serviceTitle}</h3>
                  <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{ord.description}</p>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-600 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                    <span className="truncate">{ord.customerAddress}</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-700">
                    <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Thời gian: <strong>{ord.scheduledTime}</strong></span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-zinc-200/60">
                    <span className="text-zinc-500">Ước tính biểu phí:</span>
                    <strong className="text-zinc-900 font-mono text-sm">{ord.estimatedPrice}</strong>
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
                    className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-semibold text-xs transition-colors"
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
        <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
          <span>Công việc đang nhận &amp; Tiến độ thực hiện</span>
          <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
            {activeOrders.length} đơn
          </span>
        </h2>

        {activeOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-zinc-200 text-zinc-500 text-xs">
            Bạn hiện chưa có công việc nào đang xử lý.
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-blue-200 p-5 sm:p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-zinc-900">#{ord.orderNumber}</span>
                      <span className="text-zinc-300">•</span>
                      <span className="text-xs font-semibold text-blue-600">{ord.categoryName}</span>
                    </div>
                    <h3 className="text-base font-bold text-zinc-900 mt-1">{ord.serviceTitle}</h3>
                  </div>
                  <OrderStatusBadge status={ord.status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2">
                    <p className="text-zinc-600 leading-relaxed">
                      <strong>Chi tiết:</strong> {ord.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-zinc-600">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{ord.customerAddress}</span>
                    </div>
                  </div>

                  <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Khách hàng:</span>
                      <strong className="text-zinc-900">{ord.customerName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Số điện thoại:</span>
                      <strong className="text-blue-600 font-mono">{ord.customerPhone}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Khoảng giá dự kiến:</span>
                      <strong className="text-zinc-900 font-mono">{ord.estimatedPrice}</strong>
                    </div>
                  </div>
                </div>

                {/* Progress Update Action Buttons */}
                <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveChatOrder(ord)}
                    className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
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
        <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
          <span>Lịch sử các đơn đã hoàn tất &amp; Nhận đánh giá</span>
          <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
            {finishedOrders.length}
          </span>
        </h2>

        {finishedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-zinc-200 text-zinc-400 text-xs">
            Chưa có đơn hàng nào hoàn tất trong phiên này.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100 overflow-hidden">
            {finishedOrders.map((ord) => (
              <div key={ord.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-900">#{ord.orderNumber}</span>
                    <span className="font-semibold text-zinc-700">{ord.serviceTitle}</span>
                  </div>
                  <p className="text-zinc-500 mt-0.5">Khách: {ord.customerName} • {ord.customerAddress}</p>
                  {ord.reviewComment && (
                    <p className="text-emerald-700 italic mt-1 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                      ★ {ord.rating}/5 — "{ord.reviewComment}"
                    </p>
                  )}
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="text-zinc-400 text-[11px] block">Thanh toán hoàn tất:</span>
                  <strong className="text-sm font-mono text-emerald-600 font-bold">
                    {ord.finalPrice?.toLocaleString('vi-VN')} đ
                  </strong>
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
            <p className="text-xs text-zinc-600">
              Bạn đang báo hoàn thành công việc cho đơn hàng <strong>#{completeOrderTarget.orderNumber}</strong>. Vui lòng nhập số tiền thực tế khách cần thanh toán theo đối chiếu bảng giá chuẩn:
            </p>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                Chi phí nghiệm thu thực tế (VNĐ) *
              </label>
              <input
                type="number"
                required
                min={50000}
                step={10000}
                value={actualPriceInput}
                onChange={(e) => setActualPriceInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-base font-mono font-bold text-zinc-900 focus:bg-white focus:border-blue-600 outline-none"
              />
              <span className="text-[11px] text-zinc-400 mt-1 block">
                Khoảng giá niêm yết ban đầu: {completeOrderTarget.estimatedPrice}
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCompleteOrderTarget(null)}
                className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Gửi nghiệm thu cho khách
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
