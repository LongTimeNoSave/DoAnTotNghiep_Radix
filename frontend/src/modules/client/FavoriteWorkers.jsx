import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DirectBookingModal } from '../../components/common/DirectBookingModal';
import { TechnicianProfileModal } from '../../components/common/TechnicianProfileModal';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import {
  Heart,
  Star,
  MapPin,
  Calendar,
  Eye,
  Trash2,
  Search
} from 'lucide-react';

export const FavoriteWorkers = () => {
  const { technicians, favoriteTechIds, toggleFavoriteTech } = useApp();

  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'available'
  const [bookingTech, setBookingTech] = useState(null);
  const [profileTech, setProfileTech] = useState(null);

  const allSavedTechs = technicians.filter((t) =>
    favoriteTechIds.includes(t.id)
  );
  const availableSavedCount = allSavedTechs.filter((t) => t.isAvailable).length;
  const savedTechs =
    statusFilter === 'available'
      ? allSavedTechs.filter((t) => t.isAvailable)
      : allSavedTechs;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
            <span>Danh sách thợ quen đã lưu</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Thợ yêu thích của bạn ({allSavedTechs.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi nhanh trạng thái rảnh/bận và đặt lịch lại chỉ với 1 lần chạm.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({allSavedTechs.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('available')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === 'available'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đang rảnh ({availableSavedCount})
            </button>
          </div>

          <Link
            to="/technicians"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm thêm thợ</span>
          </Link>
        </div>
      </div>

      {/* Saved List */}
      {savedTechs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Heart className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            {allSavedTechs.length === 0
              ? 'Bạn chưa lưu kỹ thuật viên yêu thích nào'
              : 'Không có thợ yêu thích nào đang rảnh lúc này'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Hãy bấm vào biểu tượng trái tim trên thẻ kỹ thuật viên ở danh sách tìm kiếm, đề xuất matching hoặc lịch sử đơn hàng để lưu thợ quen cho lần đặt sau.
          </p>
          <div className="pt-2">
            <Link
              to="/technicians"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Khám phá danh bạ thợ ngay</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedTechs.map((tech) => (
            <div
              key={tech.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between space-y-4 hover:border-slate-300 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <img
                        src={resolveAvatarSrc(tech.avatar)}
                        alt={tech.fullName}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200 bg-slate-50"
                      />
                      <span
                        className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                          tech.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      ></span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {tech.fullName}
                      </h3>
                      <p className="text-xs text-blue-600 font-medium">
                        {tech.specialty}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <strong className="text-slate-900">{tech.rating}</strong>
                        <span className="text-slate-400">
                          ({tech.reviewsCount} đánh giá)
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex-shrink-0 ${
                      tech.isAvailable
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {tech.isAvailable ? 'Đang rảnh' : 'Đang bận'}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">
                      {tech.operatingAreas?.join(', ')} • Cách {tech.distanceKm}{' '}
                      km
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Kinh nghiệm: <strong>{tech.experienceYears} năm</strong></span>
                    <span>Hoàn thành: <strong>{tech.completedJobs} đơn</strong></span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavoriteTech(tech.id)}
                  title="Bỏ lưu khỏi danh sách yêu thích"
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bỏ lưu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProfileTech(tech)}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Hồ sơ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingTech(tech)}
                  className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Đặt lịch nhanh</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <TechnicianProfileModal
        technician={profileTech}
        isOpen={!!profileTech}
        onClose={() => setProfileTech(null)}
        onBookDirect={(t) => setBookingTech(t)}
      />

      <DirectBookingModal
        technician={bookingTech}
        isOpen={!!bookingTech}
        onClose={() => setBookingTech(null)}
      />
    </div>
  );
};
