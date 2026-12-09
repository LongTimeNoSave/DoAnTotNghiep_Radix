import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RatingStars } from '../../components/common/RatingStars';
import { Modal } from '../../components/common/Modal';
import {
  AlertTriangle,
  MessageSquare,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Trash2,
  ShieldAlert,
  Search,
  FileCheck
} from 'lucide-react';

export const DisputeReviewMgmt = () => {
  const {
    disputes,
    reviews,
    resolveDispute,
    toggleReviewVisibility,
    deleteReview
  } = useApp();

  const [activeTab, setActiveTab] = useState('disputes'); // 'disputes' | 'reviews'
  const [disputeFilter, setDisputeFilter] = useState('all'); // 'all' | 'pending' | 'resolved'
  const [reviewSearch, setReviewSearch] = useState('');

  // Dispute Modal state
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Filter disputes
  const filteredDisputes = disputes.filter(d => {
    if (disputeFilter === 'all') return true;
    if (disputeFilter === 'pending') return d.status !== 'resolved';
    return d.status === 'resolved';
  });

  // Filter reviews
  const filteredReviews = reviews.filter(r => {
    return (
      r.customerName.toLowerCase().includes(reviewSearch.toLowerCase()) ||
      r.technicianName.toLowerCase().includes(reviewSearch.toLowerCase()) ||
      r.comment.toLowerCase().includes(reviewSearch.toLowerCase())
    );
  });

  // Handle open dispute modal
  const handleOpenDisputeModal = (dispute) => {
    setSelectedDispute(dispute);
    setResolutionNote(dispute.resolutionNote || 'Admin đã liên hệ 2 bên và giải quyết ổn thỏa.');
  };

  const handleConfirmResolve = (e) => {
    e.preventDefault();
    if (!selectedDispute) return;
    resolveDispute(selectedDispute.id, resolutionNote);
    showToast(`Đã giải quyết thành công khiếu nại mã ${selectedDispute.id}`);
    setSelectedDispute(null);
  };

  const handleToggleReview = (rev) => {
    toggleReviewVisibility(rev.id);
    const newStatus = rev.status === 'visible' ? 'đã được ẩn' : 'đã hiển thị trở lại';
    showToast(`Đánh giá ${newStatus}`);
  };

  const handleDeleteReview = (rev) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này?')) {
      deleteReview(rev.id);
      showToast('Đã xóa đánh giá khỏi hệ thống');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Xử lý Tranh chấp & Kiểm duyệt Đánh giá
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Bảo vệ quyền lợi khách hàng, giải quyết khiếu nại kỹ thuật và loại bỏ đánh giá gian lận
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('disputes')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'disputes'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Khiếu nại Tranh chấp ({disputes.filter(d => d.status !== 'resolved').length} chờ)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-blue-600" />
            <span>Kiểm duyệt Đánh giá ({reviews.length})</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ================= TAB 1: DISPUTES RESOLUTION ================= */}
      {activeTab === 'disputes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Danh sách khiếu nại giữa Khách hàng & Thợ</h2>
            <div className="flex items-center gap-1.5">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'pending', label: 'Chờ giải quyết' },
                { id: 'resolved', label: 'Đã hoàn tất' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setDisputeFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    disputeFilter === f.id
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredDisputes.map((dispute) => (
              <div
                key={dispute.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-slate-300 transition-all space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                        {dispute.id}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">Đơn: {dispute.orderId}</span>
                    </div>

                    {dispute.status === 'resolved' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã giải quyết
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock className="w-3.5 h-3.5" />
                        Đang xem xét
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-red-500" />
                      <span>{dispute.issueType}</span>
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span>Khách hàng: <strong className="text-slate-800">{dispute.customerName}</strong></span>
                      <span>•</span>
                      <span>Thợ: <strong className="text-slate-800">{dispute.technicianName}</strong></span>
                    </div>
                  </div>

                  <div className="mt-3 p-3 bg-red-50/50 rounded-xl border border-red-100 text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-red-800 block mb-0.5">Nội dung phản ánh:</span>
                    {dispute.description}
                  </div>

                  {dispute.resolutionNote && (
                    <div className="mt-3 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs text-slate-700 leading-relaxed">
                      <span className="font-semibold text-emerald-800 block mb-0.5">Biên bản xử lý của Admin:</span>
                      {dispute.resolutionNote}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  {dispute.status !== 'resolved' ? (
                    <button
                      type="button"
                      onClick={() => handleOpenDisputeModal(dispute)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <FileCheck className="w-4 h-4" />
                      <span>Xử lý & Ghi nhận kết quả</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenDisputeModal(dispute)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                    >
                      Xem lại biên bản xử lý
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredDisputes.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <h3 className="text-base font-semibold text-slate-800">Không có tranh chấp nào cần giải quyết</h3>
              <p className="text-xs text-slate-500 mt-1">Hệ thống đang hoạt động ổn định và an toàn</p>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: REVIEWS MODERATION ================= */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Kiểm duyệt đánh giá & Chống spam</h2>
              <p className="text-xs text-slate-500">
                Ẩn các bình luận vi phạm tiêu chuẩn cộng đồng hoặc nghi vấn dìm uy tín thợ
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm bình luận, tên khách, thợ..."
                value={reviewSearch}
                onChange={e => setReviewSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className={`p-4 rounded-xl border transition-all ${
                  rev.status === 'hidden'
                    ? 'bg-slate-100/70 border-slate-300 opacity-75'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <RatingStars rating={rev.rating} size="sm" />
                    <span className="font-bold text-slate-900 text-sm">{rev.customerName}</span>
                    <span className="text-xs text-slate-400">đánh giá cho</span>
                    <span className="text-xs font-semibold text-blue-600">{rev.technicianName}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {rev.status === 'hidden' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-200 text-slate-700">
                        <EyeOff className="w-3.5 h-3.5" />
                        Đang bị ẩn
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700">
                        <Eye className="w-3.5 h-3.5" />
                        Đang hiển thị
                      </span>
                    )}

                    <span className="text-xs text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-700 mt-2 italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                  "{rev.comment}"
                </p>

                <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-400 font-mono">Đơn: {rev.orderId}</span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleReview(rev)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                        rev.status === 'hidden'
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {rev.status === 'hidden' ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Mở hiển thị</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Ẩn đánh giá</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa vi phạm</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Xử lý khiếu nại */}
      {selectedDispute && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedDispute(null)}
          title={`Xử lý khiếu nại tranh chấp #${selectedDispute.id}`}
        >
          <form onSubmit={handleConfirmResolve} className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
              <div><strong>Đơn hàng:</strong> {selectedDispute.orderId}</div>
              <div><strong>Khách hàng:</strong> {selectedDispute.customerName}</div>
              <div><strong>Kỹ thuật viên:</strong> {selectedDispute.technicianName}</div>
              <div><strong>Vấn đề:</strong> {selectedDispute.issueType}</div>
              <div className="text-slate-600 mt-1 italic">"{selectedDispute.description}"</div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hướng xử lý & Kết luận của Quản trị viên
              </label>
              <textarea
                rows={4}
                required
                value={resolutionNote}
                onChange={e => setResolutionNote(e.target.value)}
                placeholder="Ghi nhận phương án giải quyết (VD: Thợ hoàn trả 100k tiền chênh lệch, kích hoạt gói bảo hành...)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedDispute(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
              >
                Lưu kết quả & Đóng khiếu nại
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
