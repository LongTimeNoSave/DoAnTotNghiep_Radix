import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ApprovalStatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  MapPin,
  Phone,
  Briefcase,
  AlertCircle,
  Search,
  Filter
} from 'lucide-react';

export const WorkerApprovals = () => {
  const { technicians, approveTechnician, rejectTechnician } = useApp();
  const [filterStatus, setFilterStatus] = useState('all'); // all | pending | approved | rejected
  const [searchQuery, setSearchQuery] = useState('');

  // State cho Modal từ chối
  const [rejectingTech, setRejectingTech] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // State cho Modal xem chi tiết
  const [viewingTech, setViewingTech] = useState(null);

  const filteredTechs = technicians.filter(tech => {
    const matchStatus = filterStatus === 'all' || tech.approvalStatus === filterStatus;
    const matchQuery =
      tech.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tech.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tech.phone.includes(searchQuery);
    return matchStatus && matchQuery;
  });

  const handleApprove = (tech) => {
    approveTechnician(tech.id);
    setActionSuccess(`Đã phê duyệt thành công hồ sơ của thợ ${tech.fullName}`);
    setTimeout(() => setActionSuccess(''), 4000);
  };

  const handleOpenRejectModal = (tech) => {
    setRejectingTech(tech);
    setRejectReason(tech.rejectionReason || 'Hồ sơ chưa cung cấp đủ chứng chỉ chuyên môn và giấy tờ xác minh danh tính.');
  };

  const handleConfirmReject = () => {
    if (!rejectingTech) return;
    rejectTechnician(rejectingTech.id, rejectReason);
    setActionSuccess(`Đã từ chối hồ sơ thợ ${rejectingTech.fullName}`);
    setRejectingTech(null);
    setRejectReason('');
    setTimeout(() => setActionSuccess(''), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
            Thẩm định & Phê duyệt Hồ sơ Thợ
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Kiểm tra chứng chỉ nghề, lý lịch tư pháp và xác nhận quyền hạn nhận đơn dịch vụ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
            {technicians.filter(t => t.approvalStatus === 'pending').length} hồ sơ chờ duyệt
          </span>
        </div>
      </div>

      {/* Success notification */}
      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên thợ, chuyên ngành, số ĐT..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-zinc-400 mr-1 hidden sm:block" />
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'pending', label: 'Chờ duyệt' },
            { id: 'approved', label: 'Đã duyệt' },
            { id: 'rejected', label: 'Bị từ chối' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                filterStatus === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Technicians List / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredTechs.map((tech) => (
          <div
            key={tech.id}
            className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-5 flex flex-col justify-between hover:border-zinc-300 transition-all space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={tech.avatar}
                    alt={tech.fullName}
                    className="w-14 h-14 rounded-2xl object-cover border border-zinc-200"
                  />
                  <div>
                    <h3 className="font-bold text-zinc-900 text-base flex items-center gap-2">
                      <span>{tech.fullName}</span>
                    </h3>
                    <p className="text-xs text-indigo-600 font-medium">{tech.specialty}</p>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-zinc-400" />
                        {tech.experienceYears} năm kinh nghiệm
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-zinc-400" />
                        {tech.phone}
                      </span>
                    </div>
                  </div>
                </div>

                <ApprovalStatusBadge status={tech.approvalStatus} />
              </div>

              {/* Khu vực & Chứng chỉ */}
              <div className="mt-4 pt-3 border-t border-zinc-100 space-y-2">
                <div className="flex items-start gap-1.5 text-xs text-zinc-600">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{tech.address}</span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tech.certificates?.slice(0, 2).map((cert, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-medium border border-amber-200/50"
                    >
                      <Award className="w-3 h-3 text-amber-600" />
                      <span className="truncate max-w-[200px]">{cert}</span>
                    </span>
                  ))}
                  {tech.certificates?.length > 2 && (
                    <span className="text-[11px] text-zinc-400 self-center">
                      +{tech.certificates.length - 2} bằng cấp khác
                    </span>
                  )}
                </div>

                {tech.approvalStatus === 'rejected' && tech.rejectionReason && (
                  <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs mt-2 border border-red-100">
                    <span className="font-semibold">Lý do từ chối:</span> {tech.rejectionReason}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setViewingTech(tech)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
              >
                Xem chi tiết hồ sơ
              </button>

              <div className="flex items-center gap-2">
                {tech.approvalStatus !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleApprove(tech)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Phê duyệt</span>
                  </button>
                )}

                {tech.approvalStatus !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => handleOpenRejectModal(tech)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 flex items-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Từ chối</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTechs.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-zinc-200">
          <Clock className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-zinc-800">Không tìm thấy hồ sơ thợ nào phù hợp</h3>
          <p className="text-xs text-zinc-500 mt-1">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
        </div>
      )}

      {/* Modal Từ chối kèm lý do */}
      {rejectingTech && (
        <Modal
          isOpen={true}
          onClose={() => setRejectingTech(null)}
          title="Từ chối phê duyệt hồ sơ kỹ thuật viên"
        >
          <div className="space-y-4">
            <p className="text-sm text-zinc-600">
              Bạn đang thực hiện từ chối duyệt hồ sơ của thợ{' '}
              <strong className="text-zinc-900">{rejectingTech.fullName}</strong>. Vui lòng nêu rõ lý do để kỹ thuật viên có thể bổ sung hoặc cập nhật lại.
            </p>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Lý do từ chối (Gửi qua SMS & App)</label>
              <textarea
                rows={4}
                required
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="VD: Giấy chứng nhận tốt nghiệp mờ, thiếu căn cước công dân gắn chip hoặc lý lịch tư pháp..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingTech(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-zinc-600 hover:bg-zinc-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
              >
                Xác nhận từ chối
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal Xem chi tiết hồ sơ */}
      {viewingTech && (
        <Modal
          isOpen={true}
          onClose={() => setViewingTech(null)}
          title="Chi tiết hồ sơ Kỹ thuật viên"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4 border-b border-zinc-100 pb-4">
              <img
                src={viewingTech.avatar}
                alt={viewingTech.fullName}
                className="w-16 h-16 rounded-2xl object-cover border border-zinc-200"
              />
              <div>
                <h3 className="font-bold text-zinc-900 text-lg">{viewingTech.fullName}</h3>
                <p className="text-xs text-indigo-600 font-semibold">{viewingTech.specialty}</p>
                <div className="flex items-center gap-2 mt-1">
                  <ApprovalStatusBadge status={viewingTech.approvalStatus} />
                  <span className="text-xs text-zinc-500">Mã: {viewingTech.id}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-zinc-50 rounded-xl">
                <span className="text-zinc-400 block mb-0.5">Số điện thoại:</span>
                <span className="font-semibold text-zinc-800">{viewingTech.phone}</span>
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl">
                <span className="text-zinc-400 block mb-0.5">Kinh nghiệm:</span>
                <span className="font-semibold text-zinc-800">{viewingTech.experienceYears} năm thực tế</span>
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl col-span-2">
                <span className="text-zinc-400 block mb-0.5">Địa chỉ thường trú:</span>
                <span className="font-semibold text-zinc-800">{viewingTech.address}</span>
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl col-span-2">
                <span className="text-zinc-400 block mb-0.5">Khu vực phục vụ:</span>
                <span className="font-semibold text-zinc-800">
                  {viewingTech.operatingAreas?.join(', ') || 'Toàn TP. Đà Nẵng'}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2">Chứng chỉ nghề & Bằng cấp</h4>
              <div className="space-y-1.5">
                {viewingTech.certificates?.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs p-2 bg-amber-50 text-amber-900 rounded-lg">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span className="font-medium">{c}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setViewingTech(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
