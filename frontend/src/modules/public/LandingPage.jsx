import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { RatingStars } from '../../components/common/RatingStars';
import { DirectBookingModal } from '../../components/common/DirectBookingModal';
import { TechnicianProfileModal } from '../../components/common/TechnicianProfileModal';
import {
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Phone,
  Calendar,
  Zap,
  Droplets,
  Wind,
  Tv,
  Key,
  ShieldAlert,
  Star,
  Users,
  Compass,
  Heart,
  X,
  Eye
} from 'lucide-react';

export const LandingPage = () => {
  const { categories, technicians, isFavoriteTech, toggleFavoriteTech } = useApp();
  const navigate = useNavigate();

  const [selectedCat, setSelectedCat] = useState('electric');
  const [addressInput, setAddressInput] = useState('88 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM');
  const [urgency, setUrgency] = useState('immediate');

  // State cho Tìm kiếm thợ trực tiếp trên Trang chủ
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerCatFilter, setWorkerCatFilter] = useState('all');
  const [workerAreaFilter, setWorkerAreaFilter] = useState('all');
  const [bookingTech, setBookingTech] = useState(null);
  const [profileTech, setProfileTech] = useState(null);

  const workerAreas = useMemo(() => {
    const s = new Set();
    technicians
      .filter((t) => t.approvalStatus === 'approved')
      .forEach((t) => t.operatingAreas?.forEach((a) => s.add(a)));
    return Array.from(s);
  }, [technicians]);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    navigate(`/matching?cat=${selectedCat}&addr=${encodeURIComponent(addressInput)}&urgency=${urgency}`);
  };

  const getCategoryIcon = (code) => {
    switch (code) {
      case 'electric': return <Zap className="w-5 h-5 text-amber-500" />;
      case 'plumbing': return <Droplets className="w-5 h-5 text-blue-500" />;
      case 'hvac': return <Wind className="w-5 h-5 text-cyan-500" />;
      case 'appliances': return <Tv className="w-5 h-5 text-purple-500" />;
      case 'locksmith': return <Key className="w-5 h-5 text-emerald-500" />;
      case 'waterproofing': return <ShieldAlert className="w-5 h-5 text-rose-500" />;
      default: return <Zap className="w-5 h-5 text-blue-500" />;
    }
  };

  const approvedTechs = technicians.filter(t => t.approvalStatus === 'approved').slice(0, 4);

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO SECTION & QUICK BOOKING CONSOLE */}
      <section className="relative bg-gradient-to-b from-blue-50/70 via-white to-zinc-50 pt-12 pb-16 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/80 text-blue-800 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                <span>Hệ thống điều phối thợ sửa chữa gia đình 24/7</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-zinc-900 tracking-tight leading-tight">
                Gọi thợ sửa chữa tận nhà nhanh chóng, đúng giá niêm yết
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl">
                Kết nối trực tiếp kỹ thuật viên điện, nước, điện lạnh và khóa đã qua thẩm định tay nghề thực tế. Báo giá minh bạch trước khi làm, hỗ trợ bảo hành chính thức 30 ngày.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/matching"
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-sm hover:shadow flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đăng yêu cầu &amp; Đề xuất thợ</span>
                </Link>

                <a
                  href="tel:18008122"
                  className="px-5 py-3 rounded-xl bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-800 font-semibold text-sm transition-colors flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span>Tổng đài: 1800 8122</span>
                </a>
              </div>

              {/* 3 Core Trust Badges */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-zinc-200/80">
                <div>
                  <div className="text-xl font-bold font-mono text-blue-600">15-30p</div>
                  <div className="text-xs text-zinc-500">Có mặt tại nhà</div>
                </div>
                <div>
                  <div className="text-xl font-bold font-mono text-zinc-900">100%</div>
                  <div className="text-xs text-zinc-500">Thợ qua sát hạch</div>
                </div>
                <div>
                  <div className="text-xl font-bold font-mono text-emerald-600">30 ngày</div>
                  <div className="text-xs text-zinc-500">Bảo hành điện tử</div>
                </div>
              </div>
            </div>

            {/* Right Booking Console Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-zinc-200 shadow-xl shadow-zinc-200/50">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-5">
                  <div className="flex items-center gap-2">
                    <Compass className="w-5 h-5 text-blue-600" />
                    <h3 className="text-base font-bold text-zinc-900">Tìm thợ gần bạn nhất</h3>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    ● 48 thợ online
                  </span>
                </div>

                <form onSubmit={handleQuickSearch} className="space-y-4">
                  {/* Category select */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                      Vấn đề sự cố cần sửa
                    </label>
                    <select
                      value={selectedCat}
                      onChange={(e) => setSelectedCat(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-sm font-medium text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.code}>
                          {cat.name} ({cat.minPrice.toLocaleString('vi-VN')} đ - {cat.maxPrice.toLocaleString('vi-VN')} đ)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Address input */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                      Khu vực / Địa chỉ của bạn
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={addressInput}
                        onChange={(e) => setAddressInput(e.target.value)}
                        placeholder="Nhập quận huyện hoặc đường..."
                        className="w-full pl-9 pr-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Urgency */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                      Thời gian mong muốn
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setUrgency('immediate')}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                          urgency === 'immediate'
                            ? 'bg-blue-50 border-blue-600 text-blue-700'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        <span>Cấp tốc (15-30p)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUrgency('scheduled')}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                          urgency === 'scheduled'
                            ? 'bg-blue-50 border-blue-600 text-blue-700'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Đặt theo lịch hẹn</span>
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Tìm thợ &amp; Xem đề xuất thuật toán</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES BENTO GRID & ESTIMATED PRICING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Danh mục thiết yếu</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight mt-1">
              Dịch vụ sửa chữa kỹ thuật phổ biến
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Bảng giá khởi điểm công khai, thợ tiếp nhận việc ngay trong 15 phút.
            </p>
          </div>
          <Link
            to="/matching"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Tất cả dịch vụ</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl p-6 border border-zinc-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  {getCategoryIcon(cat.code)}
                </div>
                <h3 className="text-base font-bold text-zinc-900 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                  {cat.shortDesc}
                </p>

                {/* Popular service list */}
                <ul className="mt-4 space-y-1.5">
                  {cat.popularServices?.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="text-xs text-zinc-600 flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                      <span className="truncate">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-zinc-400 block">Biểu phí niêm yết từ</span>
                  <span className="text-sm font-bold font-mono text-zinc-900">
                    {cat.minPrice.toLocaleString('vi-VN')} đ <span className="text-[11px] font-normal text-zinc-500">/ {cat.unit}</span>
                  </span>
                </div>

                <Link
                  to={`/matching?cat=${cat.code}`}
                  className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-blue-600 hover:text-white text-zinc-700 text-xs font-semibold transition-colors"
                >
                  Đặt ngay
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. QUY TRÌNH 3 BƯỚC MINH BẠCH */}
      <section className="bg-zinc-100/70 py-16 border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Quy trình làm việc</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight mt-1">
              Đặt thợ sửa chữa an tâm chỉ với 3 bước
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Không cần gọi điện lòng vòng, không sợ bị kê khống giá hay phát sinh phụ phí ngoài ý muốn.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm relative">
              <span className="text-xs font-black font-mono px-2 py-1 bg-blue-50 text-blue-600 rounded-lg">
                BƯỚC 01
              </span>
              <h3 className="text-base font-bold text-zinc-900 mt-3">Chọn dịch vụ &amp; Mô tả lỗi</h3>
              <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                Chọn danh mục sự cố hư hỏng (điện, nước, điều hòa...), đính kèm mô tả lỗi và địa chỉ nhà bạn trực tiếp trên ứng dụng.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm relative">
              <span className="text-xs font-black font-mono px-2 py-1 bg-blue-50 text-blue-600 rounded-lg">
                BƯỚC 02
              </span>
              <h3 className="text-base font-bold text-zinc-900 mt-3">Hệ thống gợi ý thợ tối ưu</h3>
              <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                Thuật toán tự động tính toán điểm phù hợp (Matching Score) dựa trên khoảng cách, điểm uy tín và tỷ lệ nhận việc để đề xuất thợ tốt nhất.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm relative">
              <span className="text-xs font-black font-mono px-2 py-1 bg-blue-50 text-blue-600 rounded-lg">
                BƯỚC 03
              </span>
              <h3 className="text-base font-bold text-zinc-900 mt-3">Nghiệm thu &amp; Bảo hành 30 ngày</h3>
              <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                Thợ đến kiểm tra, báo giá niêm yết trước khi làm. Sau khi sửa xong, khách nghiệm thu, thanh toán và nhận phiếu bảo hành điện tử.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED TECHNICIANS SPOTLIGHT + TÌM KIẾM THỢ TRỰC TIẾP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Đội ngũ tay nghề cao</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight mt-1">
              Tìm thợ quen &amp; Kỹ thuật viên tiêu biểu
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Tìm trực tiếp theo tên thợ, chuyên môn hoặc khu vực để xem hồ sơ và đặt lịch ngay.
            </p>
          </div>
          <Link
            to="/technicians"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Xem toàn bộ danh bạ thợ</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Thanh tìm kiếm & Bộ lọc thợ trực tiếp */}
        <div className="bg-white p-3.5 rounded-2xl border border-zinc-200 shadow-2xs mb-6 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={workerSearch}
              onChange={(e) => setWorkerSearch(e.target.value)}
              placeholder="Gõ tên thợ cần tìm (VD: Tuấn, Thắng, Nam, Trí)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm text-zinc-900"
            />
            {workerSearch && (
              <button
                type="button"
                onClick={() => setWorkerSearch('')}
                aria-label="Xóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="md:col-span-3">
            <select
              value={workerCatFilter}
              onChange={(e) => setWorkerCatFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm text-zinc-700 bg-white"
            >
              <option value="all">Tất cả chuyên môn</option>
              {categories.map((c) => (
                <option key={c.id} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={workerAreaFilter}
              onChange={(e) => setWorkerAreaFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm text-zinc-700 bg-white"
            >
              <option value="all">Mọi khu vực</option>
              {workerAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(() => {
          const q = workerSearch.toLowerCase().trim();
          const filteredHomeTechs = approvedTechs.filter((tech) => {
            const matchQ =
              !q ||
              tech.fullName.toLowerCase().includes(q) ||
              tech.specialty.toLowerCase().includes(q);
            const matchCat =
              workerCatFilter === 'all' ||
              tech.categoryCodes?.includes(workerCatFilter);
            const matchArea =
              workerAreaFilter === 'all' ||
              tech.operatingAreas?.includes(workerAreaFilter);
            return matchQ && matchCat && matchArea;
          });

          if (filteredHomeTechs.length === 0) {
            return (
              <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-zinc-800">
                  Không tìm thấy kỹ thuật viên nào khớp với "{workerSearch}"
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setWorkerSearch('');
                    setWorkerCatFilter('all');
                    setWorkerAreaFilter('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Xóa bộ lọc
                </button>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredHomeTechs.map((tech) => {
                const favorited = isFavoriteTech(tech.id);
                return (
                  <div
                    key={tech.id}
                    className="bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:border-zinc-300 hover:shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-48 bg-zinc-100 overflow-hidden">
                        <img
                          src={tech.avatar}
                          alt={tech.fullName}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform"
                        />
                        <div
                          className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-white text-[10px] font-semibold flex items-center gap-1 shadow-sm ${
                            tech.isAvailable ? 'bg-emerald-600' : 'bg-zinc-600'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                          {tech.isAvailable ? 'Sẵn sàng nhận việc' : 'Đang bận'}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavoriteTech(tech.id)}
                          aria-label={favorited ? 'Bỏ lưu thợ yêu thích' : 'Lưu thợ yêu thích'}
                          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                            favorited
                              ? 'bg-rose-500 text-white'
                              : 'bg-white/90 text-zinc-600 hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${favorited ? 'fill-white' : ''}`} />
                        </button>
                        <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-xs font-mono font-medium flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{tech.rating} ({tech.reviewsCount})</span>
                        </div>
                      </div>

                      <div className="p-4 space-y-2">
                        <h3 className="text-base font-bold text-zinc-900">{tech.fullName}</h3>
                        <p className="text-xs text-blue-600 font-medium">{tech.specialty}</p>

                        <div className="text-[11px] text-zinc-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                          <span className="truncate">{tech.operatingAreas?.join(', ')}</span>
                        </div>

                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600">
                          <span>Kinh nghiệm:</span>
                          <strong className="text-zinc-900 font-semibold">{tech.experienceYears} năm</strong>
                        </div>
                        <div className="flex items-center justify-between text-xs text-zinc-600">
                          <span>Tỷ lệ nhận việc:</span>
                          <strong className="text-emerald-600 font-semibold">{tech.acceptanceRate}%</strong>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setProfileTech(tech)}
                        className="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Hồ sơ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingTech(tech)}
                        className="flex-1 py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold text-center transition-colors"
                      >
                        Đặt lịch trực tiếp
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </section>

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

      {/* 5. CALL TO ACTION FOR TECHNICIANS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-900 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold">
              Gia nhập đội ngũ thợ chuyên nghiệp
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Bạn là kỹ thuật viên có tay nghề điện, nước, điện lạnh?
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Trở thành đối tác của RADIX Repair để nhận việc liên tục quanh khu vực của bạn, thu nhập minh bạch, tự chủ thời gian và không lo bị ép giá.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <Link
              to="/register?role=technician"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm text-center transition-colors shadow-sm"
            >
              Đăng ký làm Thợ đối tác
            </Link>
            <Link
              to="/worker/profile"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-sm text-center transition-colors"
            >
              Xem quy chuẩn hồ sơ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
