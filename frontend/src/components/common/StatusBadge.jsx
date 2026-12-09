export const OrderStatusBadge = ({ status }) => {
  const config = {
    pending: { label: 'Chờ thợ nhận', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
    accepted: { label: 'Thợ đã nhận đơn', bg: 'bg-blue-50 text-blue-700 border-blue-200' },
    in_progress: { label: 'Đang thực hiện', bg: 'bg-blue-50 text-blue-700 border-blue-200' },
    completed: { label: 'Chờ nghiệm thu', bg: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    finished: { label: 'Hoàn tất & Đã đánh giá', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    cancelled: { label: 'Đã hủy', bg: 'bg-slate-100 text-slate-600 border-slate-200' },
  }[status] || { label: status, bg: 'bg-slate-100 text-slate-600 border-slate-200' };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg}`}>
      {config.label}
    </span>
  );
};

export const ApprovalStatusBadge = ({ status }) => {
  const config = {
    approved: { label: 'Đã phê duyệt', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    pending: { label: 'Chờ Admin duyệt', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
    rejected: { label: 'Bị từ chối', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
  }[status] || { label: status, bg: 'bg-slate-100 text-slate-600 border-slate-200' };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg}`}>
      {config.label}
    </span>
  );
};

export const AvailabilityBadge = ({ isAvailable }) => {
  return isAvailable ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      Sẵn sàng nhận việc
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
      <span className="w-2 h-2 rounded-full bg-slate-400"></span>
      Tạm nghỉ / Đang bận
    </span>
  );
};
