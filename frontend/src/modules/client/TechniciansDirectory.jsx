import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { DirectBookingModal } from '../../components/common/DirectBookingModal';
import { TechnicianProfileModal } from '../../components/common/TechnicianProfileModal';
import { resolveAvatarSrc, sanitizeCustomAvatar } from '../../utils/avatarUtils';
import {
  Search,
  X,
  MapPin,
  Star,
  Heart,
  Calendar,
  Eye,
  Filter,
  Users
} from 'lucide-react';

export const TechniciansDirectory = () => {
  const { technicians, categories, isFavoriteTech, toggleFavoriteTech } =
    useApp();
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const handleToggleFav = (techId) => {
    if (!isAuthenticated || role === 'guest') {
      navigate('/login?redirect=%2Ftechnicians');
      return;
    }
    toggleFavoriteTech(techId);
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedArea, setSelectedArea] = useState('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [bookingTech, setBookingTech] = useState(null);
  const [profileTech, setProfileTech] = useState(null);

  const approvedTechs = useMemo(
    () => technicians.filter((t) => t.approvalStatus === 'approved'),
    [technicians]
  );

  const allAreas = useMemo(() => {
    const areaSet = new Set();
    approvedTechs.forEach((t) => {
      t.operatingAreas?.forEach((a) => areaSet.add(a));
    });
    return Array.from(areaSet);
  }, [approvedTechs]);

  const filteredTechs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return approvedTechs.filter((tech) => {
      const matchesQuery =
        !q ||
        tech.fullName.toLowerCase().includes(q) ||
        tech.specialty.toLowerCase().includes(q) ||
        tech.operatingAreas?.some((a) => a.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === 'all' ||
        tech.categoryCodes?.includes(selectedCategory);

      const matchesArea =
        selectedArea === 'all' || tech.operatingAreas?.includes(selectedArea);

      const matchesAvailability = !onlyAvailable || tech.isAvailable;

      return (
        matchesQuery && matchesCategory && matchesArea && matchesAvailability
      );
    });
  }, [
    approvedTechs,
    searchQuery,
    selectedCategory,
    selectedArea,
    onlyAvailable
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedArea('all');
    setOnlyAvailable(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>Tìm kiếm &amp; Đặt lịch trực tiếp</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Danh bạ Kỹ thuật viên RADIX
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Tìm nhanh thợ quen theo tên, chuyên môn hoặc khu vực để xem hồ sơ và đặt lịch trực tiếp.
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 self-start sm:self-auto">
          Hiển thị <strong className="text-blue-600">{filteredTechs.length}</strong> / {approvedTechs.length} thợ
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input with Quick Clear */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập tên thợ (VD: Nguyễn Văn Tuấn, Thắng)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm text-slate-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter by Category */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm text-slate-700 bg-white"
            >
              <option value="all">Tất cả chuyên môn</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.code}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Area */}
          <div className="md:col-span-2">
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm text-slate-700 bg-white"
            >
              <option value="all">Mọi khu vực</option>
              {allAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Only Available */}
          <div className="md:col-span-2 flex items-center">
            <label className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50 text-xs font-semibold text-slate-700 select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span>Chỉ thợ rảnh</span>
            </label>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredTechs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Filter className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            Không tìm thấy kỹ thuật viên phù hợp
          </h3>
          <p className="text-xs text-slate-500">
            Thử thay đổi tên tìm kiếm hoặc xóa bộ lọc chuyên môn / khu vực.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            Xóa toàn bộ bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredTechs.map((tech) => {
            const favorited = isFavoriteTech(tech.id);

            return (
              <div
                key={tech.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-slate-300 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 bg-slate-50 border-b border-slate-100 overflow-hidden flex items-center justify-center">
                    <img
                      src={resolveAvatarSrc(tech.avatar)}
                      alt={tech.fullName}
                      className={`w-full h-full ${
                        sanitizeCustomAvatar(tech.avatar)
                          ? 'object-cover object-center'
                          : 'object-contain p-4'
                      }`}
                    />
                    <div
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-white text-[10px] font-semibold flex items-center gap-1 shadow-sm ${
                        tech.isAvailable ? 'bg-emerald-600' : 'bg-slate-600'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      {tech.isAvailable ? 'Đang rảnh' : 'Đang bận'}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleFav(tech.id)}
                      aria-label={
                        favorited ? 'Bỏ lưu thợ yêu thích' : 'Lưu thợ yêu thích'
                      }
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                        favorited
                          ? 'bg-rose-500 text-white'
                          : 'bg-white/90 text-slate-600 hover:text-rose-500'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${favorited ? 'fill-white' : ''}`}
                      />
                    </button>

                    <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-xs font-mono font-medium flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>
                        {tech.rating} ({tech.reviewsCount})
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {tech.fullName}
                    </h3>
                    <p className="text-xs text-blue-600 font-medium line-clamp-1">
                      {tech.specialty}
                    </p>

                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">
                        {tech.operatingAreas?.join(', ')}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                      <span>Kinh nghiệm:</span>
                      <strong className="text-slate-900 font-semibold">
                        {tech.experienceYears} năm
                      </strong>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Khoảng cách:</span>
                      <strong className="text-blue-600 font-mono">
                        {tech.distanceKm} km
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setProfileTech(tech)}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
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
                    <span>Đặt lịch trực tiếp</span>
                  </button>
                </div>
              </div>
            );
          })}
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
