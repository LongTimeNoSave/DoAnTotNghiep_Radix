import { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { RadixLogo } from '../../components/common/RadixLogo';
import { AddressAutocompleteInput } from '../../components/common/AddressAutocompleteInput';
import {
  Wrench,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  QrCode,
  ArrowRight,
  ArrowLeft,
  Check,
  Award
} from 'lucide-react';

export const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get('role') === 'technician' ? 'technician' : 'customer';

  const [step, setStep] = useState(1); // 1: Vai trò & Liên hệ | 2: Tài khoản & Bảo mật
  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: 'Quận Hải Châu, TP. Đà Nẵng'
  });
  const [showPass, setShowPass] = useState({ main: false, confirm: false });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { registerUser } = useAuth();
  const { upsertWorkerProfile, registerUserInAdminList } = useApp();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  // Đánh giá độ mạnh mật khẩu (0 -> 4)
  const passwordStrength = useMemo(() => {
    const p = formData.password;
    if (!p) return { score: 0, label: '', color: 'bg-slate-200' };
    if (p.length < 8) {
      return { score: 1, label: 'Tối thiểu 8 ký tự', color: 'bg-rose-500' };
    }
    let s = 2;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s += 1;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s += 1;
    if (s === 2) return { score: 2, label: 'Trung bình', color: 'bg-amber-500' };
    if (s === 3) return { score: 3, label: 'Tốt', color: 'bg-teal-600' };
    return { score: 4, label: 'Rất an toàn', color: 'bg-emerald-600' };
  }, [formData.password]);

  const handleNextStep = () => {
    setError('');
    const cleanName = formData.fullName.trim();
    const cleanPhone = formData.phone.replace(/\s+/g, '');

    if (cleanName.length < 2) {
      setError('Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).');
      return;
    }

    if (!/^0\d{8,10}$/.test(cleanPhone)) {
      setError(
        'Số điện thoại chưa đúng định dạng Việt Nam (bắt đầu bằng số 0, từ 9–11 chữ số).'
      );
      return;
    }

    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim()) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Mật khẩu phải có độ dài tối thiểu từ 8 ký tự trở lên.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    setIsSubmitting(true);
    const res = await registerUser({
      ...formData,
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      username: formData.username.trim(),
      phone: formData.phone.trim(),
      role
    });
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error || 'Không thể đăng ký tài khoản, vui lòng kiểm tra lại.');
      return;
    }

    registerUserInAdminList?.(res.user);
    if (role === 'technician') {
      upsertWorkerProfile?.({
        id: res.user.id,
        userId: res.user.id,
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        specialty: 'Kỹ thuật viên sửa chữa dân dụng',
        experienceYears: 2,
        categoryCodes: ['electric'],
        operatingAreas: ['Hải Châu'],
        certificates: [
          {
            id: 'cred-init-' + Date.now(),
            docType: 'identity',
            title: 'CCCD gắn chip 2 mặt (Khai báo khi đăng ký)',
            docNumber: 'Chờ cập nhật số CCCD',
            issuer: 'Cục Cảnh sát QLHC về TTXH',
            issuedDate: new Date().toISOString().slice(0, 10),
            expiryDate: '',
            proofImageUrl: '',
            verified: false
          }
        ],
        approvalStatus: 'pending'
      });
    }

    setIsSuccess(true);
    setTimeout(() => {
      if (role === 'technician') {
        navigate('/worker/profile');
      } else {
        navigate('/matching');
      }
    }, 1000);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* CỘT TRÁI (5 COLS): BẢNG THƯƠNG HIỆU & PHÁC HỌA ĐÀ NẴNG (ĐỒNG BỘ LOGIN) */}
        <div className="hidden lg:flex lg:col-span-5 bg-slate-50 border-r border-slate-200 p-8 flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <RadixLogo size={34} showSubtitle={false} />
              <span
                className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
                  role === 'technician'
                    ? 'bg-teal-50 border-teal-200 text-teal-800'
                    : 'bg-blue-50 border-blue-200 text-blue-700'
                }`}
              >
                {role === 'technician' ? 'Đối tác Kỹ thuật viên' : 'Khách hàng Đà Nẵng'}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-headline font-extrabold text-slate-900 leading-snug tracking-tight">
                {role === 'customer'
                  ? 'Gọi thợ uy tín tận nhà, minh bạch giá ngay từ đầu'
                  : 'Gia nhập đội ngũ kỹ thuật viên chuẩn hóa tại TP. Đà Nẵng'}
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {role === 'customer'
                  ? 'Đăng ký 1 lần để đặt lịch cấp tốc 15–30 phút, theo dõi lộ trình thợ và lưu trữ phiếu bảo hành điện tử.'
                  : 'Tiếp cận nguồn đơn sửa chữa ổn định theo tọa độ GPS gần nhất với cơ chế tính điểm uy tín công bằng.'}
              </p>
            </div>
          </div>

          {/* Minh họa phác họa nét mảnh đồng bộ Trang chủ */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3 overflow-hidden">
            <img
              src="/hero-sketch-danang.jpg"
              alt="Minh họa phác họa dịch vụ sửa chữa tại nhà Đà Nẵng"
              className="hero-sketch-art w-full h-44 object-contain"
            />
          </div>

          {/* 3 Quyền lợi thích ứng theo vai trò */}
          {role === 'customer' ? (
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200/70 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block">0đ khảo sát &amp; báo giá chuẩn</strong>
                  <span className="text-[11px] text-slate-500">
                    Biết trước khung giá niêm yết trước khi xác nhận đặt thợ.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200/70 text-teal-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <QrCode className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block">Thanh toán Tiền mặt hoặc VietQR 24/7</strong>
                  <span className="text-[11px] text-slate-500">
                    Chỉ quyết toán sau khi nghiệm thu thiết bị vận hành ổn định.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block">Thẻ Bảo hành điện tử 30 ngày</strong>
                  <span className="text-[11px] text-slate-500">
                    Hỗ trợ bảo hành miễn phí 100% nếu tái phát lỗi kỹ thuật cũ.
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200/70 text-teal-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block">Điều phối đơn gần trong bán kính 15 km</strong>
                  <span className="text-[11px] text-slate-500">
                    Chủ động bật/tắt trạng thái nhận việc theo lịch cá nhân.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200/70 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block">Hồ sơ pháp lý 3 tầng chuẩn NĐ 44/2016</strong>
                  <span className="text-[11px] text-slate-500">
                    Đủ chứng chỉ được cộng tối đa +15% điểm ưu tiên ghép đơn.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Award className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block">Thu nhập &amp; điểm uy tín minh bạch</strong>
                  <span className="text-[11px] text-slate-500">
                    Theo dõi lịch sử đơn, tỷ lệ nhận việc và doanh thu theo tháng.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CỘT PHẢI (7 COLS): FORM ĐĂNG KÝ 2 BƯỚC (2-STEP WIZARD) */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto space-y-5">
            {/* Logo mobile + Thanh chuyển tab Đăng nhập | Đăng ký */}
            <div className="space-y-4">
              <div className="lg:hidden">
                <RadixLogo size={32} showSubtitle={false} />
              </div>

              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-bold">
                <Link
                  to="/login"
                  className="py-2 text-center rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Đăng nhập
                </Link>
                <div className="py-2 text-center rounded-lg bg-white text-blue-700 shadow-2xs">
                  Đăng ký tài khoản
                </div>
              </div>
            </div>

            {/* Heading + Thanh tiến trình 2 bước */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-2xl font-headline font-black text-slate-900 tracking-tight">
                  Tạo tài khoản mới
                </h1>
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  Bước {step}/2
                </span>
              </div>

              {/* 2-Step Visual Stepper */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep(1);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    step === 1
                      ? 'border-blue-600 bg-blue-50/50 text-blue-900'
                      : 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                      step === 1
                        ? 'bg-blue-600 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {step > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold block leading-tight truncate">
                      Vai trò &amp; Liên hệ
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate">
                      Họ tên, SĐT, địa chỉ
                    </span>
                  </div>
                </button>

                <div
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    step === 2
                      ? 'border-blue-600 bg-blue-50/50 text-blue-900'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                      step === 2
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    2
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold block leading-tight truncate">
                      Tài khoản &amp; Bảo mật
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate">
                      Email &amp; mật khẩu
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {isSuccess ? (
              <div className="p-7 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2.5">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
                <h3 className="text-base font-bold text-emerald-900">
                  Khởi tạo tài khoản thành công!
                </h3>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  {role === 'technician'
                    ? 'Đang chuyển tới trang Hồ sơ Chuyên môn để bạn hoàn thiện giấy tờ pháp lý...'
                    : 'Đang chuyển bạn vào trang Điều phối & Tìm thợ tại TP. Đà Nẵng...'}
                </p>
              </div>
            ) : step === 1 ? (
              /* ================= BƯỚC 1: VAI TRÒ & THÔNG TIN LIÊN HỆ ================= */
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Bạn tham gia với vai trò *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('customer')}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                        role === 'customer'
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-2 ring-blue-600/15'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg flex-shrink-0 ${
                          role === 'customer'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">Khách hàng</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          Đặt thợ sửa chữa
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('technician')}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                        role === 'technician'
                          ? 'border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-600/15'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg flex-shrink-0 ${
                          role === 'technician'
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Wrench className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">Thợ sửa chữa</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          Đối tác nhận việc
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                    htmlFor="fullName"
                  >
                    Họ và tên đầy đủ *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Ví dụ: Nguyễn Văn An"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                    htmlFor="phone"
                  >
                    Số điện thoại liên hệ *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="0912 345 678"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                    htmlFor="address"
                  >
                    {role === 'technician'
                      ? 'Địa chỉ trạm xuất phát tại TP. Đà Nẵng'
                      : 'Địa chỉ mặc định tại TP. Đà Nẵng'}
                  </label>
                  <AddressAutocompleteInput
                    id="address"
                    showGpsButton={false}
                    value={formData.address}
                    onChange={(val) =>
                      setFormData((prev) => ({ ...prev, address: val }))
                    }
                    onSelectPlace={(place) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: place.fullAddress
                      }))
                    }
                    placeholder="Gõ số nhà, tên đường, quận tại Đà Nẵng..."
                  />
                </div>

                {role === 'technician' && (
                  <div className="p-3 bg-teal-50/70 rounded-xl border border-teal-200 text-xs text-teal-900 leading-relaxed">
                    <strong>Lưu ý đối tác Thợ:</strong> Sau khi tạo tài khoản, bạn sẽ được hướng dẫn bổ sung chứng chỉ &amp; giấy tờ pháp lý để Quản trị viên phê duyệt trước khi nhận đơn.
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <span>Tiếp tục sang Bước 2</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              /* ================= BƯỚC 2: TÀI KHOẢN & BẢO MẬT ================= */
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Tóm tắt Bước 1 */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <strong className="text-slate-900 block truncate">
                      {formData.fullName}
                    </strong>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {formData.phone} ·{' '}
                      {role === 'technician' ? 'Thợ sửa chữa' : 'Khách hàng'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep(1);
                    }}
                    className="text-blue-600 hover:underline font-semibold text-xs flex-shrink-0"
                  >
                    Sửa lại
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                      htmlFor="email"
                    >
                      Địa chỉ email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="email@example.com"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                      htmlFor="username"
                    >
                      Tên đăng nhập
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="username"
                        name="username"
                        type="text"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="nguyenvanan"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                    htmlFor="password"
                  >
                    Mật khẩu (tối thiểu 8 ký tự) *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="password"
                      name="password"
                      type={showPass.main ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Nhập mật khẩu bảo mật..."
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                    />
                    <button
                      type="button"
                      aria-label={showPass.main ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      onClick={() =>
                        setShowPass((p) => ({ ...p, main: !p.main }))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    >
                      {showPass.main ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Thanh đo độ mạnh mật khẩu 4 nấc */}
                  {formData.password && (
                    <div className="mt-2 space-y-1">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((bar) => (
                          <div
                            key={bar}
                            className={`h-1.5 rounded-full transition-colors ${
                              passwordStrength.score >= bar
                                ? passwordStrength.color
                                : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 block">
                        Độ mạnh mật khẩu:{' '}
                        <strong className="text-slate-800">
                          {passwordStrength.label}
                        </strong>
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                    htmlFor="confirmPassword"
                  >
                    Nhập lại mật khẩu *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showPass.confirm ? 'text' : 'password'}
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Nhập lại mật khẩu để xác nhận..."
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPass.confirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                      }
                      onClick={() =>
                        setShowPass((p) => ({ ...p, confirm: !p.confirm }))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    >
                      {showPass.confirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep(1);
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Quay lại</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>
                      {isSubmitting
                        ? 'Đang khởi tạo tài khoản...'
                        : 'Hoàn tất đăng ký'}
                    </span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            <p className="text-center text-slate-400 text-[11px] pt-2 border-t border-slate-100">
              Bằng việc đăng ký, bạn đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của RADIX Platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
