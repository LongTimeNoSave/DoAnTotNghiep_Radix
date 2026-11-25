import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { matchTechniciansForCategory } from '../../services/mockApi';
import { RatingStars } from '../../components/common/RatingStars';
import { Modal } from '../../components/common/Modal';
import {
  Sparkles,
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
  Info,
  Heart
} from 'lucide-react';

export const RequestMatching = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { categories, technicians, algorithmWeights, createOrder, isFavoriteTech, toggleFavoriteTech } = useApp();
  const { currentUser } = useAuth();

  const initialCat = searchParams.get('cat') || 'electric';
  const initialAddr = searchParams.get('addr') || (currentUser?.address || '88 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM');
  const initialUrgency = searchParams.get('urgency') || 'immediate';

  const [categoryCode, setCategoryCode] = useState(initialCat);
  const [serviceTitle, setServiceTitle] = useState('');
  const [description, setDescription] = useState('');
  const [customerAddress, setCustomerAddress] = useState(initialAddr);
  const [urgency, setUrgency] = useState(initialUrgency);
  const [scheduledDateTime, setScheduledDateTime] = useState('2026-11-20T19:30');

  // Trạng thái tìm kiếm
  const [hasSearched, setHasSearched] = useState(true);
  const [matchedList, setMatchedList] = useState([]);
  const [selectedTech, setSelectedTech] = useState(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  // Danh mục hiện tại
  const currentCategory = categories.find(c => c.code === categoryCode) || categories[0];

  // Tính toán đề xuất thợ
  useEffect(() => {
    const results = matchTechniciansForCategory(technicians, categoryCode, algorithmWeights);
    setMatchedList(results);
  }, [categoryCode, technicians, algorithmWeights]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const results = matchTechniciansForCategory(technicians, categoryCode, algorithmWeights);
    setMatchedList(results);
    setHasSearched(true);
  };

  const handleSelectTech = (tech) => {
    setSelectedTech(tech);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmBooking = () => {
    if (!selectedTech) return;

    const estimatedPriceText = `${currentCategory.minPrice.toLocaleString('vi-VN')} đ - ${currentCategory.maxPrice.toLocaleString('vi-VN')} đ`;

    createOrder({
      customerId: currentUser?.id || 'usr-client-1',
      customerName: currentUser?.fullName || 'Khách hàng',
      customerPhone: currentUser?.phone || '0912 345 678',
      customerAddress: customerAddress,
      categoryCode: categoryCode,
      categoryName: currentCategory.name,
      serviceTitle: serviceTitle || `Sửa chữa ${currentCategory.name}`,
      description: description || 'Khách hàng yêu cầu kiểm tra và khắc phục sự cố tại nhà theo bảng giá niêm yết.',
      urgency: urgency,
      scheduledTime: urgency === 'immediate' ? 'Cấp tốc 15-30 phút' : scheduledDateTime,
      estimatedPrice: estimatedPriceText,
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
      case 'appliances': return <Tv className="w-4 h-4 text-purple-500" />;
      case 'locksmith': return <Key className="w-4 h-4 text-emerald-500" />;
      case 'waterproofing': return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      default: return <Zap className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Thuật toán GPS Proximity Dispatching</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
          Đăng yêu cầu &amp; Đề xuất thợ tối ưu
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Hệ thống phân tích khoảng cách, điểm uy tín, tỷ lệ nhận việc và tình trạng rảnh để ghép nối thợ tốt nhất.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* FORM ĐĂNG YÊU CẦU (Left 5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-zinc-200 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-zinc-900 border-b border-zinc-100 pb-3 flex items-center justify-between">
            <span>Thông tin sự cố &amp; Địa điểm</span>
            <span className="text-xs font-normal text-zinc-400">Bước 1/2</span>
          </h2>

          <form onSubmit={handleSearchSubmit} className="space-y-4">
            {/* Chọn danh mục */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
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
                        : 'border-zinc-200 hover:bg-zinc-50 text-zinc-700'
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
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                Tiêu đề sự cố
              </label>
              <input
                type="text"
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
                placeholder="Ví dụ: Chập aptomat tầng 2, mất điện ổ cắm"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none"
              />
            </div>

            {/* Mô tả chi tiết */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                Mô tả chi tiết tình trạng lỗi
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả hiện tượng hư hỏng, loại thiết bị (ví dụ: máy lạnh Daikin 1.5HP bật không mát)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none resize-none"
              ></textarea>
            </div>

            {/* Địa chỉ nhận thợ */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                Địa chỉ có mặt *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Số nhà, tên đường, phường, quận..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>
            </div>

            {/* Mức độ khẩn cấp */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5">
                Mốc thời gian mong muốn
              </label>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setUrgency('immediate')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    urgency === 'immediate'
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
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
                      : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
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
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 border border-zinc-300 text-xs text-zinc-900 focus:bg-white focus:border-blue-600 outline-none"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors shadow-sm flex items-center justify-center gap-2 mt-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Chạy thuật toán Matching &amp; Đề xuất thợ</span>
            </button>
          </form>
        </div>

        {/* DANH SÁCH THỢ ĐỀ XUẤT THEO MATCHING SCORE (Right 7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <span>Danh sách thợ được xếp hạng theo thuật toán</span>
              <span className="text-xs font-mono font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                {matchedList.length} thợ phù hợp
              </span>
            </h2>
            <div className="text-xs text-zinc-500 hidden sm:flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Điểm = w1(Cự ly) + w2(Sao) + w3(Nhận việc) + w4(Rảnh)</span>
            </div>
          </div>

          {matchedList.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-zinc-200 space-y-3">
              <p className="text-zinc-500 text-sm">Hiện tại chưa có kỹ thuật viên được duyệt cho danh mục này.</p>
              <button
                type="button"
                onClick={() => setCategoryCode('electric')}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
              >
                Xem danh mục Điện dân dụng
              </button>
            </div>
          ) : (
            matchedList.map((tech, idx) => {
              const isBestMatch = idx === 0;

              return (
                <div
                  key={tech.id}
                  className={`bg-white rounded-2xl p-5 border transition-all ${
                    isBestMatch
                      ? 'border-blue-500 shadow-md ring-1 ring-blue-500/20'
                      : 'border-zinc-200 hover:border-zinc-300 shadow-2xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
                    <div className="flex items-center gap-3.5">
                      <div className="relative">
                        <img
                          src={tech.avatar}
                          alt={tech.fullName}
                          className="w-14 h-14 rounded-xl object-cover border border-zinc-200"
                        />
                        {tech.isAvailable && (
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" title="Đang rảnh"></span>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-zinc-900">{tech.fullName}</h3>
                          {isBestMatch && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-600 text-white uppercase tracking-wider flex items-center gap-1">
                              <Award className="w-3 h-3" />
                              Best Match #1
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-blue-600 font-medium">{tech.specialty}</p>
                        <p className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{tech.address}</span>
                        </p>
                      </div>
                    </div>

                    {/* Matching Score Badge + Favorite Toggle */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                      <button
                        type="button"
                        onClick={() => toggleFavoriteTech(tech.id)}
                        title={isFavoriteTech(tech.id) ? 'Bỏ lưu thợ yêu thích' : 'Lưu thợ yêu thích'}
                        className={`p-2.5 rounded-xl border transition-colors ${
                          isFavoriteTech(tech.id)
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-400 hover:text-rose-500 hover:bg-rose-50'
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
                    <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-100">
                      <span className="text-[10px] text-zinc-400 block uppercase font-medium">Khoảng cách</span>
                      <strong className="text-zinc-800 font-mono text-xs">{tech.distanceKm} km</strong>
                    </div>

                    <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-100">
                      <span className="text-[10px] text-zinc-400 block uppercase font-medium">Đánh giá</span>
                      <div className="flex items-center gap-1">
                        <RatingStars rating={tech.rating} size="xs" />
                        <span className="text-zinc-500 text-[11px]">({tech.reviewsCount})</span>
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-100">
                      <span className="text-[10px] text-zinc-400 block uppercase font-medium">Tỷ lệ nhận việc</span>
                      <strong className="text-emerald-600 font-mono text-xs">{tech.acceptanceRate}%</strong>
                    </div>

                    <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-100">
                      <span className="text-[10px] text-zinc-400 block uppercase font-medium">Trạng thái</span>
                      <span className={`text-[11px] font-semibold ${tech.isAvailable ? 'text-emerald-700' : 'text-zinc-500'}`}>
                        {tech.isAvailable ? '● Sẵn sàng' : '○ Đang bận'}
                      </span>
                    </div>
                  </div>

                  {/* Certificates / Highlights */}
                  {tech.certificates && tech.certificates.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-3">
                      {tech.certificates.map((cert, cIdx) => (
                        <span key={cIdx} className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 text-[10px] font-medium">
                          ✓ {cert}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                    <span className="text-xs text-zinc-500">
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
            <div className="p-3.5 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center gap-3">
              <img
                src={selectedTech.avatar}
                alt={selectedTech.fullName}
                className="w-12 h-12 rounded-xl object-cover border border-zinc-200"
              />
              <div>
                <h4 className="text-sm font-bold text-zinc-900">{selectedTech.fullName}</h4>
                <p className="text-xs text-blue-600 font-medium">{selectedTech.specialty}</p>
                <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                  <span>Cách bạn: <strong>{selectedTech.distanceKm} km</strong></span>
                  <span>•</span>
                  <span>Đánh giá: <strong>{selectedTech.rating} ⭐</strong></span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-zinc-600 bg-zinc-50 p-4 rounded-xl border border-zinc-200">
              <div className="flex justify-between">
                <span>Dịch vụ:</span>
                <strong className="text-zinc-900">{currentCategory.name}</strong>
              </div>
              <div className="flex justify-between">
                <span>Địa chỉ phục vụ:</span>
                <strong className="text-zinc-900 max-w-[65%] text-right truncate">{customerAddress}</strong>
              </div>
              <div className="flex justify-between">
                <span>Thời gian có mặt:</span>
                <strong className="text-blue-700">
                  {urgency === 'immediate' ? 'Cấp tốc 15-30 phút' : scheduledDateTime}
                </strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm">
                <span className="font-semibold text-zinc-900">Khoảng giá dự kiến:</span>
                <span className="font-bold font-mono text-blue-600">
                  {currentCategory.minPrice.toLocaleString('vi-VN')} đ – {currentCategory.maxPrice.toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed">
              🛡️ <strong>Cam kết RADIX Care:</strong> Thợ đối chiếu bảng giá chuẩn của công ty trước khi sửa chữa. Sau khi hoàn thành, bạn kiểm tra nghiệm thu hài lòng mới xác nhận thanh toán và nhận bảo hành 30 ngày.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold transition-colors"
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
    </div>
  );
};
