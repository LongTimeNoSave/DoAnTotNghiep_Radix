import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from './Modal';
import { RatingStars } from './RatingStars';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import {
  CREDENTIAL_TYPES,
  normalizeCertificatesList,
  getCertExpiryStatus
} from '../../utils/credentialUtils';
import {
  MapPin,
  Award,
  Briefcase,
  Heart,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  Phone
} from 'lucide-react';

export const TechnicianProfileModal = ({
  technician,
  isOpen,
  onClose,
  onBookDirect
}) => {
  const { categories, isFavoriteTech, toggleFavoriteTech } = useApp();
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  if (!technician) return null;

  const handleToggleFavorite = () => {
    if (!isAuthenticated || role === 'guest') {
      onClose();
      navigate('/login?redirect=%2Ftechnicians');
      return;
    }
    toggleFavoriteTech(technician.id);
  };

  const favorited = isFavoriteTech(technician.id);
  const techCategories = categories.filter((c) =>
    technician.categoryCodes?.includes(c.code)
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Hồ sơ kỹ thuật viên"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3.5">
            <img
              src={resolveAvatarSrc(technician.avatar)}
              alt={technician.fullName}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-slate-50"
            />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {technician.fullName}
              </h3>
              <p className="text-xs text-blue-600 font-semibold">
                {technician.specialty}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <RatingStars rating={technician.rating} size="xs" />
                <span className="text-xs text-slate-500 font-medium">
                  ({technician.reviewsCount} đánh giá)
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={favorited ? 'Bỏ lưu thợ yêu thích' : 'Lưu thợ yêu thích'}
            className={`p-2 rounded-xl border transition-colors ${
              favorited
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block">Kinh nghiệm</span>
            <strong className="text-sm font-bold text-slate-900">
              {technician.experienceYears} năm
            </strong>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block">Tỷ lệ nhận</span>
            <strong className="text-sm font-bold text-emerald-600">
              {technician.acceptanceRate}%
            </strong>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block">Đơn hoàn thành</span>
            <strong className="text-sm font-bold text-blue-600">
              {technician.completedJobs}
            </strong>
          </div>
        </div>

        {/* Contact & Areas */}
        <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                technician.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            ></span>
            <span>
              Trạng thái:{' '}
              <strong
                className={
                  technician.isAvailable ? 'text-emerald-700' : 'text-slate-600'
                }
              >
                {technician.isAvailable
                  ? 'Đang rảnh - Sẵn sàng nhận việc'
                  : 'Đang bận'}
              </strong>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
            <span>
              Khu vực phục vụ:{' '}
              <strong>
                {technician.operatingAreas?.join(', ') || 'TP. Đà Nẵng'}
              </strong>{' '}
              (Cách bạn ~{technician.distanceKm} km)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>
              Hotline kỹ thuật viên: <strong>{technician.phone}</strong>
            </span>
          </div>
        </div>

        {/* Categories */}
        {techCategories.length > 0 && (
          <div>
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Nhóm dịch vụ đảm nhận</span>
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {techCategories.map((c) => (
                <span
                  key={c.id}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100"
                >
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Certificates & Legal Verification */}
        {technician.certificates?.length > 0 && (() => {
          const normCerts = normalizeCertificatesList(technician.certificates);
          return (
            <div>
              <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                <span>Hồ sơ Pháp lý &amp; Chứng chỉ Đã thẩm định</span>
              </h4>
              <div className="space-y-2">
                {normCerts.map((cert) => {
                  const expStatus = getCertExpiryStatus(cert);
                  const typeLabel =
                    CREDENTIAL_TYPES[cert.docType]?.shortLabel || 'Chứng chỉ';
                  return (
                    <div
                      key={cert.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {cert.title}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {cert.issuer} · Mã: <span className="font-mono">{cert.docNumber}</span>
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold flex-shrink-0 ${
                          expStatus === 'expired'
                            ? 'bg-rose-100 text-rose-700'
                            : cert.docType === 'safety_card'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-teal-50 text-teal-700 border border-teal-200/70'
                        }`}
                      >
                        {expStatus === 'expired'
                          ? 'Hết hạn'
                          : cert.expiryDate
                          ? `Hạn: ${cert.expiryDate}`
                          : typeLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookDirect(technician);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Đặt lịch trực tiếp</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
