import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { resolveDaNangCoords } from '../../services/mockApi';
import { Modal } from './Modal';
import { AddressAutocompleteInput } from './AddressAutocompleteInput';
import { CompactMapPicker } from './CompactMapPicker';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
import { Clock, Calendar, Lock, CheckCircle2, Banknote, QrCode } from 'lucide-react';

export const DirectBookingModal = ({ technician, isOpen, onClose }) => {
  const { categories, createOrder, findActiveImmediateOrder } = useApp();
  const { currentUser, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const supportedCategories = categories.filter((c) =>
    technician?.categoryCodes?.includes(c.code)
  );
  const availableCategories =
    supportedCategories.length > 0 ? supportedCategories : categories;

  const [categoryCode, setCategoryCode] = useState(
    availableCategories[0]?.code || 'electric'
  );
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState(
    currentUser?.address || 'Đường Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng'
  );
  const [coords, setCoords] = useState(() =>
    resolveDaNangCoords(
      currentUser?.address || 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng'
    )
  );
  const [urgency, setUrgency] = useState('immediate');
  const [scheduledDateTime, setScheduledDateTime] = useState('Ngày mai, 09:00');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [error, setError] = useState('');

  useEffect(() => {
    if (technician && isOpen) {
      const firstCat =
        categories.find((c) => technician.categoryCodes?.includes(c.code)) ||
        categories[0];
      setCategoryCode(firstCat?.code || 'electric');
      setDescription('');
      setError('');
    }
  }, [technician, isOpen, categories]);

  if (!technician) return null;

  if (role === 'technician') {
    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Thông báo vai trò tài khoản"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center py-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h4 className="text-base font-bold text-slate-900">
              Bạn đang đăng nhập bằng tài khoản Kỹ thuật viên
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Để đặt lịch sửa chữa cho gia đình, vui lòng chuyển sang tài khoản Khách hàng.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  if (!isAuthenticated || role === 'guest') {
    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Yêu cầu đăng nhập tài khoản"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center py-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h4 className="text-base font-bold text-slate-900">
              Đăng nhập để đặt lịch với thợ {technician.fullName}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Khách vãng lai chỉ có quyền tra cứu bảng giá và xem danh bạ kỹ thuật viên. Vui lòng đăng nhập để đặt thợ, nhắn tin trực tiếp và nhận bảo hành điện tử 30 ngày.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/register');
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              Đăng ký mới
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/login?redirect=%2Ftechnicians');
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-sm"
            >
              Đăng nhập ngay
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  const currentCat =
    categories.find((c) => c.code === categoryCode) || categories[0];

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Vui lòng mô tả ngắn gọn sự cố cần thợ kiểm tra.');
      return;
    }

    if (urgency === 'immediate') {
      const existing = findActiveImmediateOrder(
        currentUser?.id,
        currentUser?.fullName,
        currentCat.code
      );
      if (existing) {
        setError(
          `Bạn đang có đơn cấp tốc #${existing.orderNumber} cho hạng mục ${currentCat.name} chưa hoàn tất. Vui lòng hoàn tất/hủy đơn cũ hoặc chuyển sang chế độ Hẹn giờ.`
        );
        return;
      }
    }

    const cleanAddr = address.trim() || 'Quận Hải Châu, TP. Đà Nẵng';
    const shortAddr = cleanAddr.split(',')[0].trim();
    const resolvedTitle = shortAddr
      ? `${currentCat.name} — ${shortAddr}`
      : `Đặt trực tiếp: ${currentCat.name}`;

    createOrder({
      customerId: currentUser?.id || 'usr-client-1',
      customerName: currentUser?.fullName || 'Phan Quốc Huy',
      customerPhone: currentUser?.phone || '0912 345 678',
      customerAddress: cleanAddr,
      latitude: coords.lat,
      longitude: coords.lng,
      categoryCode: currentCat.code,
      categoryName: currentCat.name,
      serviceTitle: resolvedTitle,
      description: description.trim(),
      urgency,
      scheduledTime:
        urgency === 'immediate' ? 'Cấp tốc 15-30 phút' : scheduledDateTime,
      estimatedPrice: `${currentCat.minPrice.toLocaleString('vi-VN')} đ - ${currentCat.maxPrice.toLocaleString('vi-VN')} đ`,
      paymentMethod,
      selectedTechnicianId: technician.id,
      selectedTechnicianName: technician.fullName,
      selectedTechnicianPhone: technician.phone,
      selectedTechnicianAvatar: technician.avatar
    });

    onClose();
    navigate('/my-orders');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Đặt lịch trực tiếp với kỹ thuật viên"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        {/* Technician Summary */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={resolveAvatarSrc(technician.avatar)}
              alt={technician.fullName}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-slate-50"
            />
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {technician.fullName}
              </h4>
              <p className="text-xs text-blue-600 font-medium">
                {technician.specialty}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                <span>Đánh giá: <strong>{technician.rating} ⭐</strong></span>
                <span>•</span>
                <span>Cách bạn: <strong>{technician.distanceKm} km</strong></span>
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex-shrink-0 ${
              technician.isAvailable
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}
          >
            {technician.isAvailable ? '● Đang rảnh' : '○ Đang bận'}
          </span>
        </div>

        {/* Service Category */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Chọn hạng mục sửa chữa
          </label>
          <select
            value={categoryCode}
            onChange={(e) => setCategoryCode(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-xs font-medium text-slate-900 bg-white"
          >
            {availableCategories.map((cat) => (
              <option key={cat.code} value={cat.code}>
                {cat.name} ({cat.minPrice.toLocaleString('vi-VN')} đ –{' '}
                {cat.maxPrice.toLocaleString('vi-VN')} đ / {cat.unit})
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Mô tả sự cố cần xử lý
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError('');
            }}
            placeholder="VD: Máy lạnh phòng khách chảy nước, cần vệ sinh và kiểm tra gas..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-xs text-slate-900"
          />
          {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
        </div>

        {/* Address + Interactive Map Picker */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700">
            Địa chỉ sửa chữa tại TP. Đà Nẵng *
          </label>
          <AddressAutocompleteInput
            required
            value={address}
            onChange={setAddress}
            onSelectPlace={(place) => {
              setAddress(place.fullAddress);
              setCoords({ lat: place.lat, lng: place.lng });
            }}
            placeholder="Gõ số nhà, tên đường tại Đà Nẵng..."
          />
          <CompactMapPicker
            lat={coords.lat}
            lng={coords.lng}
            heightClass="h-44"
            onPickLocation={({ fullAddress, lat, lng }) => {
              setAddress(fullAddress);
              setCoords({ lat, lng });
            }}
          />
        </div>

        {/* Timing */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setUrgency('immediate')}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              urgency === 'immediate'
                ? 'bg-blue-50 border-blue-500 text-blue-700'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Đến ngay (15-30p)</span>
          </button>
          <button
            type="button"
            onClick={() => setUrgency('scheduled')}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              urgency === 'scheduled'
                ? 'bg-blue-50 border-blue-500 text-blue-700'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Hẹn giờ cụ thể</span>
          </button>
        </div>

        {urgency === 'scheduled' && (
          <input
            type="text"
            value={scheduledDateTime}
            onChange={(e) => setScheduledDateTime(e.target.value)}
            placeholder="VD: Ngày mai, 09:00 sáng"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-xs"
          />
        )}

        {/* Payment Method */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phương thức thanh toán sau khi nghiệm thu
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                paymentMethod === 'cash'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Banknote className="w-3.5 h-3.5" />
              <span>Tiền mặt sau sửa</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('bank_transfer')}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                paymentMethod === 'bank_transfer'
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Chuyển khoản VietQR</span>
            </button>
          </div>
        </div>

        {/* Estimated price */}
        {currentCat && (
          <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
            <span className="text-slate-700 font-medium">Khoảng giá niêm yết:</span>
            <strong className="font-mono text-blue-700">
              {currentCat.minPrice.toLocaleString('vi-VN')} đ –{' '}
              {currentCat.maxPrice.toLocaleString('vi-VN')} đ
            </strong>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Xác nhận đặt lịch</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
