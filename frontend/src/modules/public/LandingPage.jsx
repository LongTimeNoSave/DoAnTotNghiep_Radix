import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { reverseGeocodeDaNang } from '../../services/mockApi';
import { DirectBookingModal } from '../../components/common/DirectBookingModal';
import { TechnicianProfileModal } from '../../components/common/TechnicianProfileModal';
import {
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowRight,
  Zap,
  Droplets,
  Wind,
  Tv,
  Key,
  ShieldAlert,
  Star,
  Heart,
  X,
  Eye,
  Check,
  CheckCircle2,
  LocateFixed,
  Radar
} from 'lucide-react';

export const LandingPage = () => {
  const { categories, technicians, isFavoriteTech, toggleFavoriteTech } = useApp();
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const handleToggleFav = (techId) => {
    if (!isAuthenticated || role === 'guest') {
      navigate('/login?redirect=%2F');
      return;
    }
    toggleFavoriteTech(techId);
  };

  // Quick Dispatch Form State
  const [selectedCat, setSelectedCat] = useState('electric');
  const [addressInput, setAddressInput] = useState(
    'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng'
  );
  const [urgency, setUrgency] = useState('immediate');

  // Search Worker Direct State
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerCatFilter, setWorkerCatFilter] = useState('all');
  const [workerAreaFilter, setWorkerAreaFilter] = useState('all');
  const [bookingTech, setBookingTech] = useState(null);
  const [profileTech, setProfileTech] = useState(null);

  const approvedTechs = useMemo(
    () => technicians.filter((t) => t.approvalStatus === 'approved'),
    [technicians]
  );

  const availableCount = useMemo(
    () => approvedTechs.filter((t) => t.isAvailable).length,
    [approvedTechs]
  );

  const workerAreas = useMemo(() => {
    const s = new Set();
    approvedTechs.forEach((t) => t.operatingAreas?.forEach((a) => s.add(a)));
    return Array.from(s);
  }, [approvedTechs]);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    navigate(
      `/matching?cat=${selectedCat}&addr=${encodeURIComponent(addressInput)}&urgency=${urgency}&auto=1`
    );
  };

  const handleUseGpsPreset = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setAddressInput(
            reverseGeocodeDaNang(pos.coords.latitude, pos.coords.longitude)
          );
        },
        () => {
          setAddressInput('Đường Bạch Đằng, Quận Hải Châu, TP. Đà Nẵng');
        },
        { timeout: 3500 }
      );
    } else {
      setAddressInput('Đường Bạch Đằng, Quận Hải Châu, TP. Đà Nẵng');
    }
  };

  const getCategoryIcon = (code, size = 'w-5 h-5') => {
    switch (code) {
      case 'electric':
        return <Zap className={`${size} text-amber-500`} />;
      case 'plumbing':
        return <Droplets className={`${size} text-blue-700`} />;
      case 'hvac':
        return <Wind className={`${size} text-teal-600`} />;
      case 'appliances':
        return <Tv className={`${size} text-sky-600`} />;
      case 'locksmith':
        return <Key className={`${size} text-emerald-600`} />;
      case 'waterproofing':
        return <ShieldAlert className={`${size} text-amber-600`} />;
      default:
        return <Zap className={`${size} text-blue-700`} />;
    }
  };

  return (
    <>
      {/* ================= 1. SPLIT HERO SECTION (Stitch + Thumbtack/bTaskee Benchmark) ================= */}
      <section data-screen="free" className="bg-gradient-to-b from-white via-white to-[#F8FAFC] border-b border-slate-200/80 pt-8 pb-14 lg:py-16 lg:min-h-[calc(100vh-100px)] lg:flex lg:items-center">
        <div className="wrap w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-enter
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
          >
            {/* Left Column (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-bold tracking-wide">
                <Radar className="w-3.5 h-3.5 text-teal-600" />
                <span>ĐIỀU PHỐI THỢ TỨC THÌ TẠI TP. ĐÀ NẴNG</span>
              </div>

              <h1 className="font-display-hero text-3xl sm:text-5xl lg:text-[52px] text-slate-900">
                Thợ sửa chữa tại nhà Đà Nẵng —{' '}
                <span className="text-blue-700">Có mặt trong 15–30 phút.</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                Phục vụ nhanh tại Hải Châu, Thanh Khê, Sơn Trà, Ngũ Hành Sơn, Liên Chiểu và Cẩm Lệ. Xem trước bảng giá niêm yết, chọn thợ tay nghề cao và nhận bảo hành điện tử 30 ngày.
              </p>

              {/* Smart Search & Dispatch Console */}
              <form
                onSubmit={handleQuickSearch}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 space-y-3.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="hero-cat"
                      className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1"
                    >
                      Dịch vụ cần sửa
                    </label>
                    <select
                      id="hero-cat"
                      value={selectedCat}
                      onChange={(e) => setSelectedCat(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.code}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-7">
                    <label
                      htmlFor="hero-addr"
                      className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1"
                    >
                      Khu vực tại Đà Nẵng
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-blue-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="hero-addr"
                        type="text"
                        value={addressInput}
                        onChange={(e) => setAddressInput(e.target.value)}
                        placeholder="Nhập tên đường, quận tại Đà Nẵng..."
                        className="w-full pl-9 pr-16 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:bg-white focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                      />
                      <button
                        type="button"
                        onClick={handleUseGpsPreset}
                        title="Định vị nhanh Hải Châu, Đà Nẵng"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <LocateFixed className="w-3 h-3" />
                        <span>GPS</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setUrgency('immediate')}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                        urgency === 'immediate'
                          ? 'bg-blue-50 text-blue-800 border border-blue-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 text-blue-700" />
                      <span>Cấp tốc 15–30p</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrgency('scheduled')}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                        urgency === 'scheduled'
                          ? 'bg-blue-50 text-blue-800 border border-blue-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Đặt lịch hẹn
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to="/technicians"
                      className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-colors text-center"
                    >
                      Tìm theo tên thợ
                    </Link>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 active:scale-[0.98] text-white text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-700/20"
                    >
                      <Radar className="w-4 h-4" />
                      <span>Gọi thợ ngay (Ghép tự động)</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Quick Category Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/matching?cat=${cat.code}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 text-slate-700 text-xs font-medium transition-all shadow-2xs"
                  >
                    {getCategoryIcon(cat.code, 'w-3.5 h-3.5')}
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>

              {/* 3 Trust Commitments */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
                  <span>Khảo sát tại nhà 0đ</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-blue-700 flex-shrink-0" />
                  <span>Thợ xác minh lý lịch 100%</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400 flex-shrink-0" />
                  <span>Bảo hành điện tử 30 ngày</span>
                </div>
              </div>
            </div>

            {/* Right Column (5 Cols): Unobstructed Real Photo + Stitch Live Radar Badges */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden bg-slate-200 border border-slate-200 shadow-xl aspect-[4/4.6]">
                <img
                  src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=85"
                  alt="Kỹ thuật viên RADIX kiểm tra hệ thống điện tại Đà Nẵng"
                  className="w-full h-full object-cover object-center"
                />

                {/* Top-left Active Workers Pill */}
                <div className="absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full bg-slate-900/85 backdrop-blur-md text-white text-[11px] font-semibold flex items-center gap-2 shadow-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>{availableCount} thợ sẵn sàng tại Hải Châu &amp; lân cận</span>
                </div>

                {/* Top-right Rating Badge */}
                <div className="absolute top-3.5 right-3.5 px-2.5 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-md flex items-center gap-1 text-xs font-bold text-slate-900">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-mono">4.98/5</span>
                </div>

                {/* Bottom Live Radar Match Card */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 bg-white/95 backdrop-blur-md rounded-xl p-3.5 shadow-lg border border-slate-200/90 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        approvedTechs[0]?.avatar ||
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
                      }
                      alt={approvedTechs[0]?.fullName || 'Nguyễn Văn Tuấn'}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {approvedTechs[0]?.fullName || 'Nguyễn Văn Tuấn'}
                        </span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        Điện &amp; Điều hòa · Hải Châu · 0.8 km
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                      96% Phù hợp
                    </span>
                    <div className="text-[10px] font-semibold text-teal-700 mt-0.5">
                      Đến sau ~12 phút
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. BẢNG GIÁ THAM KHẢO 6 DANH MỤC MINH BẠCH ================= */}
      <section data-screen="free" className="py-16 lg:py-20 bg-[#F8FAFC]">
        <div className="wrap max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                Bảng giá tham khảo minh bạch
              </span>
              <h2 className="font-display-section text-2xl sm:text-3xl text-slate-900 mt-1.5">
                Báo giá niêm yết trước khi làm — Không phát sinh phụ phí
              </h2>
            </div>
            <Link
              to="/matching"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-800"
            >
              <span>Tra cứu &amp; đặt lịch chi tiết</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="group bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                      {getCategoryIcon(cat.code, 'w-5 h-5')}
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200/70 text-[11px] font-semibold">
                      Khảo sát 0đ
                    </span>
                  </div>

                  <h3 className="text-lg font-headline font-bold text-slate-900 mt-4 group-hover:text-blue-700 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {cat.shortDesc}
                  </p>

                  <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                    {cat.popularServices.slice(0, 3).map((srv, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <Check className="w-3.5 h-3.5 text-teal-600 flex-shrink-0 mt-0.5" />
                        <span>{srv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Khung giá tham khảo:
                    </span>
                    <span className="font-mono text-sm font-bold text-blue-700">
                      {cat.minPrice.toLocaleString('vi-VN')} –{' '}
                      {cat.maxPrice.toLocaleString('vi-VN')} đ
                    </span>
                    <span className="text-[11px] text-slate-400"> / {cat.unit}</span>
                  </div>

                  <Link
                    to={`/matching?cat=${cat.code}`}
                    className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 active:scale-[0.98] text-white text-xs font-bold transition-all whitespace-nowrap"
                  >
                    Đặt dịch vụ
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 3. QUY TRÌNH ĐẶT LỊCH 3 BƯỚC (bTaskee / Stitch Style) ================= */}
      <section data-screen="free" className="py-16 lg:py-20 bg-white border-y border-slate-200/80">
        <div className="wrap max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                Quy trình đặt lịch 3 bước
              </span>
              <h2 className="font-display-section text-2xl sm:text-3xl text-slate-900 mt-1.5">
                Đơn giản, minh bạch từ lúc báo hỏng đến khi bảo hành
              </h2>
            </div>
            <Link
              to="/matching"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white text-xs sm:text-sm font-bold transition-all self-start md:self-auto shadow-xs"
            >
              <span>Bắt đầu đặt thợ ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#F8FAFC] rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
              <div className="h-44 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
                  alt="Chọn dịch vụ và mô tả sự cố"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-2.5 flex-1">
                <span className="font-mono text-xs font-bold text-white bg-blue-700 px-2.5 py-1 rounded-md">
                  BƯỚC 01
                </span>
                <h3 className="text-base font-headline font-bold text-slate-900 pt-1">
                  Chọn dịch vụ &amp; Xem trước khung giá
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Chọn nhóm sự cố (Điện, Nước, Điều hòa...), nhập địa chỉ quận tại Đà Nẵng và xem ngay khoảng giá niêm yết chuẩn trên hệ thống.
                </p>
              </div>
            </div>

            <div className="bg-[#F8FAFC] rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
              <div className="h-44 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80"
                  alt="Thuật toán ghép cặp thợ phù hợp nhất"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-2.5 flex-1">
                <span className="font-mono text-xs font-bold text-white bg-teal-600 px-2.5 py-1 rounded-md">
                  BƯỚC 02
                </span>
                <h3 className="text-base font-headline font-bold text-slate-900 pt-1">
                  Ghép thợ tối ưu &amp; Chat trực tiếp
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Hệ thống xếp hạng thợ theo điểm phù hợp (khoảng cách, uy tín, tỷ lệ nhận việc, độ rảnh) hoặc bạn chọn đặt trực tiếp thợ quen yêu thích.
                </p>
              </div>
            </div>

            <div className="bg-[#F8FAFC] rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
              <div className="h-44 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80"
                  alt="Nghiệm thu và kích hoạt bảo hành điện tử 30 ngày"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-2.5 flex-1">
                <span className="font-mono text-xs font-bold text-slate-900 bg-amber-400 px-2.5 py-1 rounded-md">
                  BƯỚC 03
                </span>
                <h3 className="text-base font-headline font-bold text-slate-900 pt-1">
                  Nghiệm thu &amp; Bảo hành 30 ngày
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Theo dõi tiến độ 5 bước theo thời gian thực, nghiệm thu hài lòng mới thanh toán và tự động kích hoạt phiếu bảo hành điện tử 30 ngày.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. TÌM THỢ THEO TÊN & KỸ THUẬT VIÊN TIÊU BIỂU ĐÀ NẴNG ================= */}
      <section data-screen="free" className="py-16 lg:py-20 bg-[#F8FAFC]">
        <div className="wrap max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                Đội ngũ đã xác minh tay nghề
              </span>
              <h2 className="font-display-section text-2xl sm:text-3xl text-slate-900 mt-1">
                Tìm thợ quen &amp; Kỹ thuật viên tiêu biểu tại Đà Nẵng
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Tìm nhanh theo tên thợ, lọc chuyên môn hoặc quận phụ trách, lưu trái tim yêu thích và đặt lịch trực tiếp.
              </p>
            </div>
            <Link
              to="/technicians"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-800"
            >
              <span>Xem toàn bộ danh bạ thợ</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs mb-6 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={workerSearch}
                onChange={(e) => setWorkerSearch(e.target.value)}
                placeholder="Gõ tên thợ cần tìm (VD: Nguyễn Văn Tuấn, Thắng, Nam)..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-700 text-sm text-slate-900"
              />
              {workerSearch && (
                <button
                  type="button"
                  onClick={() => setWorkerSearch('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <select
                value={workerCatFilter}
                onChange={(e) => setWorkerCatFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-700 text-sm text-slate-700 bg-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-700 text-sm text-slate-700 bg-white"
              >
                <option value="all">Mọi quận tại Đà Nẵng</option>
                {workerAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Grid */}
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
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    Không tìm thấy kỹ thuật viên nào khớp với "{workerSearch}"
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setWorkerSearch('');
                      setWorkerCatFilter('all');
                      setWorkerAreaFilter('all');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold"
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredHomeTechs.map((tech) => {
                  const favorited = isFavoriteTech(tech.id);
                  return (
                    <div
                      key={tech.id}
                      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-52 bg-slate-100 overflow-hidden">
                          <img
                            src={tech.avatar}
                            alt={tech.fullName}
                            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div
                            className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-white text-[10px] font-semibold flex items-center gap-1 shadow-xs ${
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
                              favorited
                                ? 'Bỏ lưu thợ yêu thích'
                                : 'Lưu thợ yêu thích'
                            }
                            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-xs transition-colors ${
                              favorited
                                ? 'bg-rose-500 text-white'
                                : 'bg-white/95 text-slate-600 hover:text-rose-500'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${favorited ? 'fill-white' : ''}`}
                            />
                          </button>

                          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-900/85 text-white text-xs font-mono font-medium flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>
                              {tech.rating} ({tech.reviewsCount})
                            </span>
                          </div>
                        </div>

                        <div className="p-4 space-y-2">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-headline font-bold text-slate-900 truncate">
                              {tech.fullName}
                            </h3>
                            <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
                          </div>
                          <p className="text-xs text-blue-700 font-medium line-clamp-1">
                            {tech.specialty}
                          </p>

                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate">
                              {tech.operatingAreas?.join(', ')}
                            </span>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                            <span>Kinh nghiệm / Hoàn thành:</span>
                            <strong className="text-slate-900 font-semibold font-mono">
                              {tech.experienceYears} năm · {tech.completedJobs} đơn
                            </strong>
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-600">
                            <span>Khoảng cách:</span>
                            <strong className="text-teal-700 font-semibold font-mono">
                              {tech.distanceKm} km
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 pt-0 flex items-center gap-2">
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
                          className="flex-1 py-2 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 active:scale-[0.98] text-white text-xs font-bold text-center transition-all"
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
        </div>
      </section>

      {/* ================= 5. ĐỐI TÁC KỸ THUẬT VIÊN ĐÀ NẴNG CTA ================= */}
      <section data-screen="free" className="py-14 bg-gradient-to-r from-blue-800 via-blue-700 to-teal-700 text-white">
        <div className="wrap max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-200 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Mạng lưới Đối tác Kỹ thuật viên Đà Nẵng</span>
            </div>
            <h2 className="font-display-section text-2xl sm:text-3xl text-white">
              Bạn có tay nghề điện, nước, điện lạnh tại Đà Nẵng?
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Đăng ký trở thành đối tác RADIX để nhận đơn hàng tự động quanh khu vực bạn phụ trách, chủ động bật/tắt giờ rảnh và minh bạch thu nhập.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <Link
              to="/register?role=technician"
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-900 font-bold text-sm text-center transition-all shadow-sm"
            >
              Đăng ký làm Thợ đối tác
            </Link>
            <Link
              to="/worker/profile"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm text-center transition-colors"
            >
              Xem quy chuẩn hồ sơ
            </Link>
          </div>
        </div>
      </section>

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
    </>
  );
};
