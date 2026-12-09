import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  matchTechniciansForCategory,
  resolveDaNangCoords,
  reverseGeocodeDaNang
} from '../../services/mockApi';
import { backendApi, mapTechnicianFromApi } from '../../services/backendApi';
import { RatingStars } from '../../components/common/RatingStars';
import { Modal } from '../../components/common/Modal';
import { AutoDispatchModal } from '../../components/common/AutoDispatchModal';
import { DaNangDispatchMap } from '../../components/common/DaNangDispatchMap';
import { AddressAutocompleteInput } from '../../components/common/AddressAutocompleteInput';
import {
  normalizeCertificatesList,
  evaluateWorkerCompliance
} from '../../utils/credentialUtils';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import {
  Sparkles,
  Radar,
  LocateFixed,
  MapPin,
  Clock,
  Calendar,
  CheckCircle,
  ShieldCheck,
  Zap,
  Droplets,
  Wind,
  Tv,
  Key,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Award,
  ChevronRight,
  Search,
  X,
  Heart,
  Banknote,
  QrCode
} from 'lucide-react';

export const RequestMatching = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    categories,
    technicians,
    algorithmWeights,
    createOrder,
    autoDispatchOrder,
    findActiveImmediateOrder,
    isFavoriteTech,
    toggleFavoriteTech,
    isBackendOnline
  } = useApp();
  const { currentUser, isAuthenticated, role } = useAuth();

  const initialCat = searchParams.get('cat') || searchParams.get('category') || 'electric';
  const initialAddr = searchParams.get('addr') || (currentUser?.address || 'Đường Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng');
  const initialUrgency = searchParams.get('urgency') || 'immediate';
  const initialLat = parseFloat(searchParams.get('lat'));
  const initialLng = parseFloat(searchParams.get('lng'));

  const [categoryCode, setCategoryCode] = useState(initialCat);
  const [serviceTitle, setServiceTitle] = useState('');
  const [description, setDescription] = useState('');
  const [customerAddress, setCustomerAddress] = useState(initialAddr);
  const [customerCoords, setCustomerCoords] = useState(() =>
    !Number.isNaN(initialLat) && !Number.isNaN(initialLng)
      ? { lat: initialLat, lng: initialLng }
      : resolveDaNangCoords(initialAddr)
  );
  const [urgency, setUrgency] = useState(initialUrgency);
  const [scheduledDateTime, setScheduledDateTime] = useState('2026-11-20T19:30');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [techSearchQuery, setTechSearchQuery] = useState('');

  // Trạng thái tìm kiếm & quét thuật toán
  const [isScanning, setIsScanning] = useState(false);
  const [matchedList, setMatchedList] = useState([]);
  const [selectedTech, setSelectedTech] = useState(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isAutoDispatchOpen, setIsAutoDispatchOpen] = useState(false);
  const autoTriggeredRef = useRef(false);

  // Danh mục hiện tại
  const currentCategory = categories.find(c => c.code === categoryCode) || categories[0];

  const runMatchingEngine = async (catCode, addr, explicitCoords = null) => {
    const coords =
      explicitCoords?.lat && explicitCoords?.lng
        ? explicitCoords
        : customerCoords?.lat && customerCoords?.lng
        ? customerCoords
        : resolveDaNangCoords(addr);
    if (isBackendOnline) {
      try {
        const res = await backendApi.recommendTechnicians({
          category_code: catCode,
          latitude: coords.lat,
          longitude: coords.lng,
        });
        if (Array.isArray(res?.results)) {
          setMatchedList(res.results.map(mapTechnicianFromApi));
          return;
        }
      } catch {
        /* fallback sang tính toán client nếu lỗi mạng */
      }
    }
    const localResults = matchTechniciansForCategory(
      technicians,
      catCode,
      algorithmWeights,
      addr,
      coords
    );
    setMatchedList(localResults);
  };

  // Đồng bộ lại danh mục nếu người dùng bấm gợi ý từ AI Chatbot khi đang ở sẵn trang /matching
  useEffect(() => {
    const urlCat = searchParams.get('cat') || searchParams.get('category');
    if (urlCat && urlCat !== categoryCode) {
      setCategoryCode(urlCat);
    }
  }, [searchParams]);

  // Tính toán đề xuất thợ tự động khi đổi danh mục / tọa độ / trọng số / danh sách thợ
  useEffect(() => {
    runMatchingEngine(categoryCode, customerAddress, customerCoords);
  }, [categoryCode, customerCoords.lat, customerCoords.lng, technicians, algorithmWeights, isBackendOnline]);

  // Nếu bấm "Gọi thợ ngay" từ Trang chủ (?auto=1) -> kiểm tra xác thực trước khi bật Radar
  useEffect(() => {
    if (searchParams.get('auto') === '1' && !autoTriggeredRef.current) {
      autoTriggeredRef.current = true;
      const nextParams = new URLSearchParams(searchParams);
      if (!isAuthenticated || role === 'guest') {
        navigate(
          `/login?redirect=${encodeURIComponent('/matching?' + nextParams.toString())}`,
          { replace: true }
        );
        return;
      }
      setIsAutoDispatchOpen(true);
      nextParams.delete('auto');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams, isAuthenticated, role, navigate]);

  const activeImmediateConflict =
    isAuthenticated && role === 'customer' && urgency === 'immediate'
      ? findActiveImmediateOrder(
          currentUser?.id,
          currentUser?.fullName,
          categoryCode
        )
      : null;

  const handleGrabAutoDispatch = (e) => {
    e.preventDefault();
    if (!isAuthenticated || role === 'guest') {
      const target = `/matching?cat=${categoryCode}&addr=${encodeURIComponent(customerAddress)}&urgency=${urgency}&auto=1`;
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    if (activeImmediateConflict) {
      navigate(`/my-orders?order=${activeImmediateConflict.id}`);
      return;
    }
    setIsAutoDispatchOpen(true);
  };

  const handleManualScan = async () => {
    setIsScanning(true);
    await runMatchingEngine(categoryCode, customerAddress);
    setTimeout(() => setIsScanning(false), 250);
  };

  const handleUseRealGps = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const addr = reverseGeocodeDaNang(
            pos.coords.latitude,
            pos.coords.longitude
          );
          setCustomerAddress(addr);
          runMatchingEngine(categoryCode, addr);
        },
        () => {
          const fallback = 'Đường Bạch Đằng, Quận Hải Châu, TP. Đà Nẵng';
          setCustomerAddress(fallback);
          runMatchingEngine(categoryCode, fallback);
        },
        { timeout: 3500 }
      );
    } else {
      setCustomerAddress('Đường Bạch Đằng, Quận Hải Châu, TP. Đà Nẵng');
    }
  };

  const handleExecuteAutoDispatch = async () => {
    const estimatedPriceText = currentCategory
      ? `${currentCategory.minPrice.toLocaleString('vi-VN')} đ - ${currentCategory.maxPrice.toLocaleString('vi-VN')} đ`
      : '150.000 đ - 450.000 đ';

    await runMatchingEngine(categoryCode, customerAddress, customerCoords);

    const shortAddr = (customerAddress || '').split(',')[0].trim();
    const defaultAutoTitle = shortAddr
      ? `${currentCategory?.name || 'Sửa chữa'} — ${shortAddr}`
      : `Gọi thợ nhanh: ${currentCategory?.name || 'Sửa chữa'}`;

    return autoDispatchOrder({
      customerId: currentUser?.id || 'usr-client-1',
      customerName: currentUser?.fullName || 'Khách hàng',
      customerPhone: currentUser?.phone || '0912 345 678',
      customerAddress,
      latitude: customerCoords?.lat,
      longitude: customerCoords?.lng,
      categoryCode,
      categoryName: currentCategory?.name || 'Sửa chữa tại nhà',
      serviceTitle: serviceTitle.trim() || defaultAutoTitle,
      description:
        description ||
        'Khách hàng bấm gọi thợ tự động — yêu cầu kiểm tra và xử lý theo bảng giá niêm yết.',
      urgency,
      scheduledTime:
        urgency === 'immediate' ? 'Cấp tốc 15-30 phút' : scheduledDateTime,
      estimatedPrice: estimatedPriceText,
      paymentMethod,
    });
  };

  const handleSelectTech = (tech) => {
    if (!isAuthenticated || role === 'guest') {
      const target = `/matching?cat=${categoryCode}&addr=${encodeURIComponent(customerAddress)}&urgency=${urgency}`;
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    if (activeImmediateConflict) {
      navigate(`/my-orders?order=${activeImmediateConflict.id}`);
      return;
    }
    setSelectedTech(tech);
    setIsConfirmModalOpen(true);
  };

  const handleToggleFavoriteGuarded = (techId) => {
    if (!isAuthenticated || role === 'guest') {
      navigate('/login?redirect=%2Fmatching');
      return;
    }
    toggleFavoriteTech(techId);
  };

  const handleConfirmBooking = () => {
    if (!selectedTech) return;

    const estimatedPriceText = `${currentCategory.minPrice.toLocaleString('vi-VN')} đ - ${currentCategory.maxPrice.toLocaleString('vi-VN')} đ`;
    const shortAddr = (customerAddress || '').split(',')[0].trim();
    const defaultManualTitle = shortAddr
      ? `${currentCategory.name} — ${shortAddr}`
      : `Sửa chữa ${currentCategory.name}`;

    createOrder({
      customerId: currentUser?.id || 'usr-client-1',
      customerName: currentUser?.fullName || 'Khách hàng',
      customerPhone: currentUser?.phone || '0912 345 678',
      customerAddress: customerAddress,
      latitude: customerCoords?.lat,
      longitude: customerCoords?.lng,
      categoryCode: categoryCode,
      categoryName: currentCategory.name,
      serviceTitle: serviceTitle.trim() || defaultManualTitle,
      description: description || 'Khách hàng yêu cầu kiểm tra và khắc phục sự cố tại nhà theo bảng giá niêm yết.',
      urgency: urgency,
      scheduledTime: urgency === 'immediate' ? 'Cấp tốc 15-30 phút' : scheduledDateTime,
      estimatedPrice: estimatedPriceText,
      paymentMethod,
      selectedTechnicianId: selectedTech.id,
      selectedTechnicianName: selectedTech.fullName,
      selectedTechnicianPhone: selectedTech.phone,
      selectedTechnicianAvatar: selectedTech.avatar
    });

    setIsConfirmModalOpen(false);
    navigate('/my-orders');
  };

  const getCatIcon = (code) => {
    switch (code) {
      case 'electric': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'plumbing': return <Droplets className="w-4 h-4 text-blue-500" />;
      case 'hvac': return <Wind className="w-4 h-4 text-cyan-500" />;
      case 'appliances': return <Tv className="w-4 h-4 text-blue-600" />;
      case 'locksmith': return <Key className="w-4 h-4 text-emerald-500" />;
      case 'waterproofing': return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      default: return <Zap className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>RADIX MATCHING ENGINE · TP. ĐÀ NẴNG</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-headline font-extrabold text-slate-900 tracking-tight">
            Đăng yêu cầu &amp; Điều phối thợ tối ưu
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Hệ thống xếp hạng thợ theo 4 tiêu chí: khoảng cách, điểm uy tín, tỷ lệ nhận việc và trạng thái sẵn sàng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-100">
            ⚡ Có mặt 15–30 phút
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-100">
            💰 Khảo sát 0đ
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
            🛡️ Bảo hành 30 ngày
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* FORM ĐĂNG YÊU CẦU (Left 5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
            <span>Thông tin sự cố &amp; Địa điểm</span>
            <span className="text-xs font-normal text-slate-400">Bước 1/2</span>
          </h2>

          <form onSubmit={handleGrabAutoDispatch} className="space-y-4">
            {activeImmediateConflict && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5 text-xs text-amber-950">
                <p className="font-bold leading-snug">
                  Bạn đang có đơn cấp tốc{' '}
                  <span className="font-mono">#{activeImmediateConflict.orderNumber}</span>{' '}
                  cho hạng mục {activeImmediateConflict.categoryName} chưa hoàn tất.
                </p>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Mỗi hạng mục chỉ nhận tối đa 1 đơn cấp tốc đang chạy cùng lúc để tránh đặt trùng. Bạn có thể theo dõi đơn hiện tại, chọn hạng mục khác hoặc chuyển sang <strong>Hẹn giờ trước</strong>.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => navigate(`/my-orders?order=${activeImmediateConflict.id}`)}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition-colors"
                  >
                    Xem đơn #{activeImmediateConflict.orderNumber}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgency('scheduled')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-semibold text-[11px] transition-colors"
                  >
                    Chuyển sang Hẹn giờ
                  </button>
                </div>
              </div>
            )}

            {/* Chọn danh mục */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Nhóm dịch vụ cần sửa *
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryCode(c.code)}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                      categoryCode === c.code
                        ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {getCatIcon(c.code)}
                    <span className="text-xs truncate">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Khoảng giá tham khảo tự động */}
            {currentCategory && (
              <div className="p-3.5 bg-blue-50/70 rounded-xl border border-blue-200 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-blue-900 font-medium">Khoảng giá niêm yết chuẩn:</span>
                  <strong className="text-blue-700 font-mono text-sm font-bold">
                    {currentCategory.minPrice.toLocaleString('vi-VN')} đ – {currentCategory.maxPrice.toLocaleString('vi-VN')} đ
                  </strong>
                </div>
                <p className="text-[11px] text-blue-800 leading-tight">
                  Áp dụng theo đơn vị tính: 1 {currentCategory.unit}. Thợ có trách nhiệm khảo sát và xác nhận giá trước khi thực hiện.
                </p>
              </div>
            )}

            {/* Tiêu đề ngắn gọn */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Tiêu đề sự cố
              </label>
              <input
                type="text"
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
                placeholder="Ví dụ: Chập aptomat tầng 2, mất điện ổ cắm"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
              />
            </div>

            {/* Mô tả chi tiết */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Mô tả chi tiết tình trạng lỗi
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả hiện tượng hư hỏng, loại thiết bị (ví dụ: máy lạnh Daikin 1.5HP bật không mát)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none resize-none"
              ></textarea>
            </div>

            {/* Địa chỉ nhận thợ (Autocomplete Đà Nẵng + Đồng bộ Bản đồ bên phải) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Địa chỉ có mặt (Gõ để gợi ý &amp; định vị bản đồ) *
              </label>
              <AddressAutocompleteInput
                required
                value={customerAddress}
                onChange={(val) => setCustomerAddress(val)}
                onSelectPlace={(place) => {
                  setCustomerAddress(place.fullAddress);
                  const nextCoords = { lat: place.lat, lng: place.lng };
                  setCustomerCoords(nextCoords);
                  runMatchingEngine(categoryCode, place.fullAddress, nextCoords);
                }}
                placeholder="Số nhà, tên đường, phường, quận tại Đà Nẵng..."
              />
            </div>

            {/* Mức độ khẩn cấp */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Mốc thời gian mong muốn
              </label>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setUrgency('immediate')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    urgency === 'immediate'
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Cấp tốc (15-30p)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUrgency('scheduled')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    urgency === 'scheduled'
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Hẹn giờ trước</span>
                </button>
              </div>

              {urgency === 'scheduled' && (
                <input
                  type="datetime-local"
                  value={scheduledDateTime}
                  onChange={(e) => setScheduledDateTime(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                />
              )}
            </div>

            {/* Phương thức thanh toán */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Phương thức thanh toán (Sau nghiệm thu)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    paymentMethod === 'cash'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>Tiền mặt tại nhà</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    paymentMethod === 'bank_transfer'
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>VietQR 24/7</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-700 to-teal-600 hover:from-blue-800 hover:to-teal-700 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-md shadow-blue-700/20 flex items-center justify-center gap-2"
              >
                <Radar className="w-4 h-4" />
                <span>Gọi thợ ngay — Tự động ghép thợ gần nhất</span>
              </button>

              <button
                type="button"
                disabled={isScanning}
                onClick={handleManualScan}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-70 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Sparkles className={`w-3.5 h-3.5 text-blue-700 ${isScanning ? 'animate-spin' : ''}`} />
                <span>
                  {isScanning
                    ? 'Đang quét tọa độ & cập nhật danh sách...'
                    : 'Hoặc quét lại để tự chọn thợ ở danh sách bên phải'}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* DANH SÁCH THỢ ĐỀ XUẤT THEO MATCHING SCORE (Right 7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <DaNangDispatchMap
            customerAddress={customerAddress}
            customerCoords={customerCoords}
            onChangeLocation={({ fullAddress, lat, lng }) => {
              setCustomerAddress(fullAddress);
              const nextCoords = { lat, lng };
              setCustomerCoords(nextCoords);
              runMatchingEngine(categoryCode, fullAddress, nextCoords);
            }}
            matchedTechnicians={matchedList}
            onSelectTechnician={handleSelectTech}
          />

          {(() => {
            const q = techSearchQuery.toLowerCase().trim();
            const displayedMatchedList = matchedList.filter((tech) => {
              if (!q) return true;
              return (
                tech.fullName.toLowerCase().includes(q) ||
                tech.specialty.toLowerCase().includes(q) ||
                tech.address.toLowerCase().includes(q)
              );
            });

            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                    <span>Danh sách thợ được xếp hạng</span>
                    <span className="text-xs font-mono font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                      {displayedMatchedList.length} thợ phù hợp
                    </span>
                  </h2>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={techSearchQuery}
                      onChange={(e) => setTechSearchQuery(e.target.value)}
                      placeholder="Tìm nhanh theo tên thợ..."
                      className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs text-slate-900"
                    />
                    {techSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setTechSearchQuery('')}
                        aria-label="Xóa tìm kiếm"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {displayedMatchedList.length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
                    <p className="text-slate-500 text-sm">
                      {techSearchQuery
                        ? `Không tìm thấy kỹ thuật viên nào khớp với "${techSearchQuery}".`
                        : 'Hiện tại chưa có kỹ thuật viên được duyệt cho danh mục này.'}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        techSearchQuery ? setTechSearchQuery('') : setCategoryCode('electric')
                      }
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                    >
                      {techSearchQuery ? 'Xóa tìm kiếm' : 'Xem danh mục Điện dân dụng'}
                    </button>
                  </div>
                ) : (
                  displayedMatchedList.map((tech, idx) => {
              const isBestMatch = idx === 0;

              return (
                <div
                  key={tech.id}
                  className={`bg-white rounded-2xl p-5 border transition-all ${
                    isBestMatch
                      ? 'border-blue-500 shadow-md ring-1 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3.5">
                      <div className="relative">
                        <img
                          src={resolveAvatarSrc(tech.avatar)}
                          alt={tech.fullName}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-slate-50"
                        />
                        {tech.isAvailable && (
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" title="Đang rảnh"></span>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">{tech.fullName}</h3>
                          {isBestMatch && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-600 text-white uppercase tracking-wider flex items-center gap-1">
                              <Award className="w-3 h-3" />
                              Best Match #1
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-blue-600 font-medium">{tech.specialty}</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{tech.address}</span>
                        </p>
                      </div>
                    </div>

                    {/* Matching Score Badge + Favorite Toggle */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                      <button
                        type="button"
                        onClick={() => handleToggleFavoriteGuarded(tech.id)}
                        title={isFavoriteTech(tech.id) ? 'Bỏ lưu thợ yêu thích' : 'Lưu thợ yêu thích'}
                        className={`p-2.5 rounded-xl border transition-colors ${
                          isFavoriteTech(tech.id)
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFavoriteTech(tech.id) ? 'fill-rose-500' : ''}`} />
                      </button>

                      <div className="text-right bg-blue-50/60 p-2.5 rounded-xl border border-blue-100 flex sm:flex-col justify-between sm:justify-center items-center sm:items-end">
                        <span className="text-[11px] font-semibold text-blue-900">Điểm phù hợp:</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xl font-black font-mono text-blue-600">{tech.matchingScore}</span>
                          <span className="text-xs text-blue-500 font-semibold">/ 100</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4 Metric Columns */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3.5 text-xs">
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Khoảng cách</span>
                      <strong className="text-slate-800 font-mono text-xs">{tech.distanceKm} km</strong>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Đánh giá</span>
                      <div className="flex items-center gap-1">
                        <RatingStars rating={tech.rating} size="xs" />
                        <span className="text-slate-500 text-[11px]">({tech.reviewsCount})</span>
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Tỷ lệ nhận việc</span>
                      <strong className="text-emerald-600 font-mono text-xs">{tech.acceptanceRate}%</strong>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Trạng thái</span>
                      <span className={`text-[11px] font-semibold ${tech.isAvailable ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {tech.isAvailable ? '● Sẵn sàng' : '○ Đang bận'}
                      </span>
                    </div>
                  </div>

                  {/* Certificates / Legal Trust Highlights */}
                  {tech.certificates && tech.certificates.length > 0 && (() => {
                    const normCerts = normalizeCertificatesList(tech.certificates);
                    const comp = evaluateWorkerCompliance(normCerts, tech.categoryCodes);
                    return (
                      <div className="flex flex-wrap gap-1.5 pt-3">
                        {comp.hasIdentity && comp.hasJudicial && (
                          <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200/70 text-[10px] font-semibold">
                            🛡️ Đã xác minh CCCD &amp; Lý lịch tư pháp
                          </span>
                        )}
                        {normCerts
                          .filter((c) => c.docType === 'safety_card' || c.docType === 'vocational')
                          .slice(0, 2)
                          .map((cert) => (
                            <span
                              key={cert.id}
                              className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium"
                            >
                              ✓ {cert.title}
                            </span>
                          ))}
                      </div>
                    );
                  })()}

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Đã sửa thành công <strong>{tech.completedJobs}</strong> đơn hàng
                    </span>

                    <button
                      type="button"
                      onClick={() => handleSelectTech(tech)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <span>Chọn thợ này &amp; Đặt lịch</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
              </>
            );
          })()}
        </div>
      </div>

      {/* 5-STEP ORDER WORKFLOW TIMELINE (Stitch Reference Strip) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <h3 className="text-sm font-headline font-bold text-slate-900">
            Quy trình xử lý đơn hàng &amp; Bảo hành khép kín RADIX
          </h3>
          <span className="text-xs font-medium text-teal-700">
            Theo dõi trực tuyến theo thời gian thực tại mục Đơn hàng
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { step: '01', title: 'Chờ xác nhận', desc: 'Tạo yêu cầu & ghép thợ' },
            { step: '02', title: 'Đã nhận việc', desc: 'Thợ xác nhận & di chuyển' },
            { step: '03', title: 'Đang thực hiện', desc: 'Kiểm tra & sửa đúng giá' },
            { step: '04', title: 'Nghiệm thu', desc: 'Khách kiểm tra vận hành' },
            { step: '05', title: 'Bảo hành 30 ngày', desc: 'Kích hoạt mã điện tử' }
          ].map((item, i) => (
            <div
              key={item.step}
              className={`p-3.5 rounded-xl border ${
                i === 0
                  ? 'bg-blue-50/70 border-blue-200'
                  : 'bg-slate-50 border-slate-200/80'
              }`}
            >
              <span
                className={`inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                  i === 0
                    ? 'bg-blue-700 text-white'
                    : i === 4
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                Bước {item.step}
              </span>
              <h4 className="text-xs font-bold text-slate-900 mt-2">{item.title}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL XÁC NHẬN ĐẶT LỊCH HẸN */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title="Xác nhận yêu cầu sửa chữa & Đặt thợ"
        maxWidth="max-w-lg"
      >
        {selectedTech && (
          <div className="space-y-4">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
              <img
                src={resolveAvatarSrc(selectedTech.avatar)}
                alt={selectedTech.fullName}
                className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-slate-50"
              />
              <div>
                <h4 className="text-sm font-bold text-slate-900">{selectedTech.fullName}</h4>
                <p className="text-xs text-blue-600 font-medium">{selectedTech.specialty}</p>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                  <span>Cách bạn: <strong>{selectedTech.distanceKm} km</strong></span>
                  <span>•</span>
                  <span>Đánh giá: <strong>{selectedTech.rating} ⭐</strong></span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between">
                <span>Dịch vụ:</span>
                <strong className="text-slate-900">{currentCategory.name}</strong>
              </div>
              <div className="flex justify-between">
                <span>Địa chỉ phục vụ:</span>
                <strong className="text-slate-900 max-w-[65%] text-right truncate">{customerAddress}</strong>
              </div>
              <div className="flex justify-between">
                <span>Thời gian có mặt:</span>
                <strong className="text-blue-700">
                  {urgency === 'immediate' ? 'Cấp tốc 15-30 phút' : scheduledDateTime}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Hình thức thanh toán:</span>
                <strong className="text-slate-900">
                  {paymentMethod === 'bank_transfer'
                    ? 'Chuyển khoản VietQR 24/7 (Sau nghiệm thu)'
                    : 'Tiền mặt tại nhà (Sau nghiệm thu)'}
                </strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-semibold text-slate-900">Khoảng giá dự kiến:</span>
                <span className="font-bold font-mono text-blue-600">
                  {currentCategory.minPrice.toLocaleString('vi-VN')} đ – {currentCategory.maxPrice.toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              🛡️ <strong>Cam kết RADIX Care:</strong> Thợ đối chiếu bảng giá chuẩn của công ty trước khi sửa chữa. Sau khi hoàn thành, bạn kiểm tra nghiệm thu hài lòng mới xác nhận thanh toán và nhận bảo hành 30 ngày.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Xác nhận tạo đơn &amp; Kết nối thợ
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL ĐIỀU PHỐI TỰ ĐỘNG KIỂU GRAB (RADAR QUÉT & GHÉP THỢ TỨC THÌ) */}
      <AutoDispatchModal
        isOpen={isAutoDispatchOpen}
        onClose={() => setIsAutoDispatchOpen(false)}
        category={currentCategory}
        customerAddress={customerAddress}
        onCompleteDispatch={handleExecuteAutoDispatch}
      />
    </div>
  );
};
