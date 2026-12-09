import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ApprovalStatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import {
  CREDENTIAL_TYPES,
  normalizeCertificatesList,
  getCertExpiryStatus,
  evaluateWorkerCompliance
} from '../../utils/credentialUtils';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  MapPin,
  Phone,
  Briefcase,
  ShieldAlert,
  ShieldCheck,
  Search,
  Filter,
  Eye,
  RefreshCw
} from 'lucide-react';

export const WorkerApprovals = () => {
  const {
    technicians,
    refreshBackendData,
    approveTechnician,
    toggleVerifyTechnicianCert,
    rejectTechnician
  } = useApp();
  const [filterStatus, setFilterStatus] = useState('all'); // all | pending | approved | rejected
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal từ chối & Modal phê duyệt đối chiếu trực tiếp tại trạm cho thợ mới đăng ký
  const [rejectingTech, setRejectingTech] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [stationApproveTech, setStationApproveTech] = useState(null);
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionWarning, setActionWarning] = useState('');

  // Modal xem chi tiết & đối chiếu giấy tờ
  const [viewingTechId, setViewingTechId] = useState(null);
  const [zoomedProofImage, setZoomedProofImage] = useState(null);

  // Tự động đồng bộ danh sách thợ mới đăng ký từ PostgreSQL khi Admin mở trang này
  useEffect(() => {
    refreshBackendData?.();
  }, []);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshBackendData?.();
    setTimeout(() => setIsRefreshing(false), 350);
  };

  const viewingTech =
    technicians.find((t) => t.id === viewingTechId) || null;

  const statusOrder = { pending: 0, rejected: 1, approved: 2 };

  const filteredTechs = technicians
    .filter((tech) => {
      const matchStatus =
        filterStatus === 'all' || tech.approvalStatus === filterStatus;
      const q = searchQuery.toLowerCase();
      const matchQuery =
        (tech.fullName || '').toLowerCase().includes(q) ||
        (tech.specialty || '').toLowerCase().includes(q) ||
        (tech.phone || '').includes(searchQuery);
      return matchStatus && matchQuery;
    })
    .sort(
      (a, b) =>
        (statusOrder[a.approvalStatus] ?? 9) -
        (statusOrder[b.approvalStatus] ?? 9)
    );

  const buildStationVerifiedDocs = (tech) => {
    const existing = normalizeCertificatesList(tech.certificates);
    const comp = evaluateWorkerCompliance(existing, tech.categoryCodes);
    const today = new Date().toISOString().slice(0, 10);
    const twoYears = new Date();
    twoYears.setFullYear(twoYears.getFullYear() + 2);
    const expStr = twoYears.toISOString().slice(0, 10);

    const nextDocs = existing.map((c) => ({ ...c, verified: true }));
    if (!comp.hasIdentity) {
      nextDocs.push({
        id: 'cred-st-id-' + Date.now(),
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt (Đã đối chiếu bản cứng tại trạm)',
        docNumber: 'Xác thực tại trạm ĐN',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: today,
        expiryDate: '',
        proofImageUrl:
          'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
        verified: true,
      });
    }
    if (!comp.hasJudicial) {
      nextDocs.push({
        id: 'cred-st-jud-' + (Date.now() + 1),
        docType: 'judicial',
        title: 'Phiếu Lý lịch tư pháp số 1 (Đối chiếu tại trạm)',
        docNumber: 'LLTP-ĐN-TRAM',
        issuer: 'Sở Tư pháp TP. Đà Nẵng',
        issuedDate: today,
        expiryDate: '',
        proofImageUrl:
          'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
        verified: true,
      });
    }
    if (comp.requiresSafetyCard && !comp.hasValidSafetyCard) {
      nextDocs.push({
        id: 'cred-st-saf-' + (Date.now() + 2),
        docType: 'safety_card',
        title: 'Thẻ An toàn điện Nhóm 3 (NĐ 44/2016/NĐ-CP)',
        docNumber: 'ATĐ-KV3-ĐN',
        issuer: 'Trung tâm Kiểm định Kỹ thuật An toàn Khu vực III — Đà Nẵng',
        issuedDate: today,
        expiryDate: expStr,
        proofImageUrl:
          'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80',
        verified: true,
      });
    }
    return nextDocs;
  };

  const handleApprove = (tech) => {
    setActionWarning('');
    const comp = evaluateWorkerCompliance(tech.certificates, tech.categoryCodes);

    // Chặn cứng nếu thẻ an toàn điện đã quá hạn 24 tháng (vi phạm NĐ 44/2016/NĐ-CP)
    if (comp.hasExpiredSafetyCard) {
      setActionWarning(
        `Không thể phê duyệt thợ ${tech.fullName}: Thẻ An toàn điện Nhóm 3 đã quá hạn 24 tháng theo Nghị định 44/2016/NĐ-CP. Vui lòng bấm "Từ chối" để yêu cầu thợ gia hạn thẻ mới.`
      );
      setTimeout(() => setActionWarning(''), 6000);
      return;
    }

    // Nếu thợ mới đăng ký chưa kịp tải đủ 3 ảnh lên web -> Mở hộp thoại xác nhận đối chiếu tại trạm
    if (!comp.isFullyCompliant) {
      setStationApproveTech(tech);
      return;
    }

    approveTechnician(tech.id);
    setActionSuccess(
      `Đã xác thực toàn bộ giấy tờ gốc và phê duyệt hồ sơ thợ ${tech.fullName}`
    );
    setTimeout(() => setActionSuccess(''), 4000);
  };

  const handleConfirmStationApprove = () => {
    if (!stationApproveTech) return;
    const stampedCerts = buildStationVerifiedDocs(stationApproveTech);
    approveTechnician(stationApproveTech.id, stampedCerts);
    setActionSuccess(
      `Đã xác nhận đối chiếu hồ sơ gốc tại trạm Đà Nẵng và phê duyệt thợ ${stationApproveTech.fullName}!`
    );
    setStationApproveTech(null);
    setTimeout(() => setActionSuccess(''), 4000);
  };

  const handleOpenRejectModal = (tech) => {
    const comp = evaluateWorkerCompliance(tech.certificates, tech.categoryCodes);
    const defaultReason =
      comp.missingRequirements.length > 0
        ? `Hồ sơ chưa đạt chuẩn pháp lý RADIX: ${comp.missingRequirements.join(
            '; '
          )}. Vui lòng chụp rõ bản gốc và nộp lại.`
        : tech.rejectionReason ||
          'Ảnh chụp chứng chỉ / CCCD bị mờ, vui lòng cập nhật lại bản chụp rõ nét để đối chiếu.';
    setRejectingTech(tech);
    setRejectReason(defaultReason);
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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Thẩm định Pháp lý &amp; Phê duyệt Hồ sơ Thợ
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Đối chiếu CCCD gắn chip, Lý lịch tư pháp số 1, hạn Thẻ An toàn điện Nhóm 3 (NĐ 44/2016/NĐ-CP) và văn bằng nghề
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
            {technicians.filter((t) => t.approvalStatus === 'pending').length} hồ sơ chờ đối chiếu
          </span>
          <button
            type="button"
            onClick={handleManualRefresh}
            title="Đồng bộ danh sách thợ mới nhất từ máy chủ"
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionWarning && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-xs sm:text-sm font-medium">
          <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <span>{actionWarning}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên thợ, chuyên ngành, số ĐT..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-400 mr-1 hidden sm:block" />
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'pending', label: 'Chờ duyệt' },
            { id: 'approved', label: 'Đã duyệt' },
            { id: 'rejected', label: 'Bị từ chối' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                filterStatus === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Technicians Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredTechs.map((tech) => {
          const normCerts = normalizeCertificatesList(tech.certificates);
          const comp = evaluateWorkerCompliance(normCerts, tech.categoryCodes);

          return (
            <div
              key={tech.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-slate-300 transition-colors space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveAvatarSrc(tech.avatar)}
                      alt={tech.fullName}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 bg-slate-50"
                    />
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {tech.fullName}
                      </h3>
                      <p className="text-xs text-blue-600 font-medium">
                        {tech.specialty}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          {tech.experienceYears} năm KN
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-mono">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {tech.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ApprovalStatusBadge status={tech.approvalStatus} />
                </div>

                {/* Khu vực & Tóm tắt tuân thủ pháp lý */}
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-start gap-1.5 text-xs text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{tech.address}</span>
                  </div>

                  {/* 3-Pillar Mini Status Row */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        comp.hasIdentity
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {comp.hasIdentity ? '✓ CCCD' : '✗ Thiếu CCCD'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        comp.hasJudicial
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {comp.hasJudicial ? '✓ Lý lịch tư pháp' : '✗ Thiếu LLTP'}
                    </span>
                    {comp.requiresSafetyCard && (
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          comp.hasValidSafetyCard
                            ? 'bg-teal-50 text-teal-800 border border-teal-200'
                            : 'bg-rose-100 text-rose-800 border border-rose-300'
                        }`}
                      >
                        {comp.hasExpiredSafetyCard
                          ? '⚠ Thẻ ATĐ quá hạn 24 tháng'
                          : comp.hasValidSafetyCard
                          ? '✓ Thẻ ATĐ Nhóm 3 còn hạn'
                          : '✗ Thiếu Thẻ ATĐ (NĐ 44)'}
                      </span>
                    )}
                  </div>

                  {/* Danh sách chứng chỉ tóm tắt */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {normCerts.slice(0, 2).map((cert) => (
                      <span
                        key={cert.id}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        <Award className="w-3 h-3 text-amber-600 flex-shrink-0" />
                        <span className="truncate max-w-[190px]">{cert.title}</span>
                      </span>
                    ))}
                    {normCerts.length > 2 && (
                      <span className="text-[11px] text-slate-400 self-center">
                        +{normCerts.length - 2} giấy tờ khác
                      </span>
                    )}
                  </div>

                  {tech.approvalStatus === 'rejected' && tech.rejectionReason && (
                    <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs mt-2 border border-rose-100">
                      <span className="font-semibold">Lý do từ chối:</span>{' '}
                      {tech.rejectionReason}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setViewingTechId(tech.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Đối chiếu giấy tờ ({comp.verifiedCount}/{comp.totalCount})</span>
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
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center gap-1.5 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Từ chối</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTechs.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">
            Không tìm thấy hồ sơ thợ nào phù hợp
          </h3>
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
            <p className="text-sm text-slate-600">
              Bạn đang thực hiện từ chối duyệt hồ sơ của thợ{' '}
              <strong className="text-slate-900">{rejectingTech.fullName}</strong>.
              Lý do dưới đây sẽ hiển thị trực tiếp trên trang Hồ sơ của thợ để bổ sung lại:
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Lý do từ chối &amp; Yêu cầu bổ sung *
              </label>
              <textarea
                rows={4}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingTech(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors"
              >
                Xác nhận từ chối
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal Xem chi tiết & Checklist Đối chiếu Giấy tờ Gốc */}
      {viewingTech && (() => {
        const normCerts = normalizeCertificatesList(viewingTech.certificates);
        const comp = evaluateWorkerCompliance(normCerts, viewingTech.categoryCodes);

        return (
          <Modal
            isOpen={true}
            onClose={() => setViewingTechId(null)}
            title="Bàn Thẩm định Pháp lý & Đối chiếu Giấy tờ Gốc"
            maxWidth="max-w-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={resolveAvatarSrc(viewingTech.avatar)}
                    alt={viewingTech.fullName}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-200 bg-slate-50"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {viewingTech.fullName}
                    </h3>
                    <p className="text-xs text-blue-600 font-semibold">
                      {viewingTech.specialty}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <ApprovalStatusBadge status={viewingTech.approvalStatus} />
                      <span className="text-xs text-slate-400 font-mono">
                        Khu vực: {viewingTech.operatingAreas?.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right hidden sm:block">
                  <span className="text-[11px] text-slate-400 block">
                    Hệ số cộng điểm năng lực S₂
                  </span>
                  <strong className="font-mono text-sm text-teal-700">
                    +{Math.round(comp.reputationBonusPct * 100)}%
                  </strong>
                </div>
              </div>

              {/* Cảnh báo nếu thiếu giấy tờ bắt buộc */}
              {!comp.isFullyCompliant ? (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Chưa đủ điều kiện cấp phép nhận đơn:</strong>{' '}
                    {comp.missingRequirements.join('; ')}.
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    Đầy đủ 3 nhóm hồ sơ pháp lý &amp; an toàn lao động bắt buộc theo quy chuẩn RADIX.
                  </span>
                </div>
              )}

              {/* Danh sách từng giấy tờ kèm ảnh minh chứng & nút tích xác thực */}
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {normCerts.map((cert) => {
                  const expStatus = getCertExpiryStatus(cert);
                  const meta =
                    CREDENTIAL_TYPES[cert.docType] || CREDENTIAL_TYPES.vocational;

                  return (
                    <div
                      key={cert.id}
                      className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        expStatus === 'expired'
                          ? 'bg-rose-50/60 border-rose-200'
                          : cert.verified
                          ? 'bg-emerald-50/30 border-emerald-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => setZoomedProofImage(cert)}
                          title="Bấm để phóng to ảnh chụp bản gốc"
                          className="relative group flex-shrink-0"
                        >
                          <img
                            src={cert.proofImageUrl}
                            alt={cert.title}
                            className="w-14 h-14 rounded-lg object-cover border border-slate-300"
                          />
                          <span className="absolute inset-0 rounded-lg bg-slate-900/45 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            Phóng to
                          </span>
                        </button>

                        <div className="space-y-0.5 min-w-0 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                              {meta.shortLabel}
                            </span>
                            <strong className="text-slate-900 truncate">
                              {cert.title}
                            </strong>
                          </div>
                          <p className="text-slate-600">
                            Mã số: <span className="font-mono font-semibold">{cert.docNumber}</span> ·{' '}
                            {cert.issuer}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Cấp ngày: {cert.issuedDate}
                            {cert.expiryDate && (
                              <span
                                className={`ml-2 font-semibold ${
                                  expStatus === 'expired'
                                    ? 'text-rose-600'
                                    : 'text-teal-700'
                                }`}
                              >
                                • Hết hạn: {cert.expiryDate}{' '}
                                {expStatus === 'expired' && '(QUÁ HẠN 24 THÁNG)'}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          toggleVerifyTechnicianCert(viewingTech.id, cert.id)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 flex-shrink-0 transition-colors ${
                          cert.verified
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {cert.verified ? 'Đã xác thực gốc' : 'Tích đối chiếu'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setViewingTechId(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  Đóng cửa sổ
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewingTech;
                      setViewingTechId(null);
                      handleOpenRejectModal(target);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700"
                  >
                    Yêu cầu bổ sung / Từ chối
                  </button>
                  {viewingTech.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      disabled={comp.hasExpiredSafetyCard}
                      onClick={() => {
                        const target = viewingTech;
                        setViewingTechId(null);
                        handleApprove(target);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white"
                    >
                      Xác nhận Phê duyệt chính thức
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* Modal Xác nhận Phê duyệt đối chiếu trực tiếp tại trạm cho Thợ mới đăng ký */}
      {stationApproveTech && (() => {
        const comp = evaluateWorkerCompliance(
          stationApproveTech.certificates,
          stationApproveTech.categoryCodes
        );
        return (
          <Modal
            isOpen={true}
            onClose={() => setStationApproveTech(null)}
            title="Phê duyệt Hồ sơ Kỹ thuật viên Mới đăng ký"
          >
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-bold">
                  Thợ {stationApproveTech.fullName} chưa tải đủ ảnh chụp 3 giấy tờ lên web:
                </p>
                <p className="text-amber-800">
                  • Đang thiếu: {comp.missingRequirements.join('; ')}.
                </p>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                Nếu bạn <strong>đã kiểm tra giấy tờ bản cứng trực tiếp tại Trạm điều phối Đà Nẵng</strong>, bạn có thể bấm xác nhận bên dưới để cấp dấu xác thực pháp lý và kích hoạt tài khoản nhận việc ngay lập tức.
              </p>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = stationApproveTech;
                    setStationApproveTech(null);
                    handleOpenRejectModal(target);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors"
                >
                  Yêu cầu thợ tự tải ảnh lên
                </button>
                <button
                  type="button"
                  onClick={handleConfirmStationApprove}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đã đối chiếu bản gốc &amp; Phê duyệt ngay</span>
                </button>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* Lightbox Phóng to Ảnh chụp Giấy tờ Gốc */}
      {zoomedProofImage && (
        <Modal
          isOpen={true}
          onClose={() => setZoomedProofImage(null)}
          title={`Ảnh chụp bản gốc: ${zoomedProofImage.title}`}
          maxWidth="max-w-xl"
        >
          <div className="space-y-3">
            <img
              src={zoomedProofImage.proofImageUrl}
              alt={zoomedProofImage.title}
              className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200 bg-slate-900"
            />
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                Số hiệu: <strong className="font-mono">{zoomedProofImage.docNumber}</strong>
              </span>
              <span>Đơn vị cấp: <strong>{zoomedProofImage.issuer}</strong></span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
