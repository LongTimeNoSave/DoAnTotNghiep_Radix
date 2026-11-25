import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';
import { RatingStars } from './RatingStars';
import {
  MapPin,
  Award,
  Briefcase,
  Heart,
  CheckCircle2,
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

  if (!technician) return null;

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
        <div className="flex items-start justify-between gap-3 border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-3.5">
            <img
              src={technician.avatar}
              alt={technician.fullName}
              className="w-16 h-16 rounded-2xl object-cover border border-zinc-200"
            />
            <div>
              <h3 className="text-base font-bold text-zinc-900">
                {technician.fullName}
              </h3>
              <p className="text-xs text-blue-600 font-semibold">
                {technician.specialty}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <RatingStars rating={technician.rating} size="xs" />
                <span className="text-xs text-zinc-500 font-medium">
                  ({technician.reviewsCount} đánh giá)
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavoriteTech(technician.id)}
            aria-label={favorited ? 'Bỏ lưu thợ yêu thích' : 'Lưu thợ yêu thích'}
            className={`p-2 rounded-xl border transition-colors ${
              favorited
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-zinc-50 border-zinc-200 text-zinc-500 hover:text-rose-600 hover:bg-rose-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-2.5 bg-zinc-50 rounded-xl border border-zinc-100">
            <span className="text-[11px] text-zinc-500 block">Kinh nghiệm</span>
            <strong className="text-sm font-bold text-zinc-900">
              {technician.experienceYears} năm
            </strong>
          </div>
          <div className="p-2.5 bg-zinc-50 rounded-xl border border-zinc-100">
            <span className="text-[11px] text-zinc-500 block">Tỷ lệ nhận</span>
            <strong className="text-sm font-bold text-emerald-600">
              {technician.acceptanceRate}%
            </strong>
          </div>
          <div className="p-2.5 bg-zinc-50 rounded-xl border border-zinc-100">
            <span className="text-[11px] text-zinc-500 block">Đơn hoàn thành</span>
            <strong className="text-sm font-bold text-blue-600">
              {technician.completedJobs}
            </strong>
          </div>
        </div>

        {/* Contact & Areas */}
        <div className="space-y-2 text-xs text-zinc-700 bg-zinc-50 p-3.5 rounded-xl border border-zinc-100">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                technician.isAvailable ? 'bg-emerald-500' : 'bg-zinc-400'
              }`}
            ></span>
            <span>
              Trạng thái:{' '}
              <strong
                className={
                  technician.isAvailable ? 'text-emerald-700' : 'text-zinc-600'
                }
              >
                {technician.isAvailable
                  ? 'Đang rảnh - Sẵn sàng nhận việc'
                  : 'Đang bận'}
              </strong>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-zinc-400 mt-0.5 flex-shrink-0" />
            <span>
              Khu vực phục vụ:{' '}
              <strong>
                {technician.operatingAreas?.join(', ') || 'TP. Hồ Chí Minh'}
              </strong>{' '}
              (Cách bạn ~{technician.distanceKm} km)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
            <span>
              Hotline kỹ thuật viên: <strong>{technician.phone}</strong>
            </span>
          </div>
        </div>

        {/* Categories */}
        {techCategories.length > 0 && (
          <div>
            <h4 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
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

        {/* Certificates */}
        {technician.certificates?.length > 0 && (
          <div>
            <h4 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Chứng chỉ & Thẩm định</span>
            </h4>
            <div className="space-y-1.5">
              {technician.certificates.map((cert, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-xs p-2 rounded-lg bg-amber-50/70 text-amber-900 border border-amber-100"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                  <span>{cert}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold transition-colors"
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
