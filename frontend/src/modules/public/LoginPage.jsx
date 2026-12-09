import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../../components/common/Modal';
import { RadixLogo } from '../../components/common/RadixLogo';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  MapPin,
  QrCode,
  ArrowRight
} from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setIsSubmitting(true);
    const res = await login(username.trim(), password);
    setIsSubmitting(false);

    if (res.success) {
      if (redirectParam && redirectParam.startsWith('/')) {
        navigate(redirectParam, { replace: true });
      } else if (res.user.role === 'technician') {
        navigate('/worker/dashboard');
      } else if (res.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/matching');
      }
    } else {
      setError(res.error || 'Tài khoản hoặc mật khẩu không chính xác.');
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSubmitted(true);
    setTimeout(() => {
      setForgotSubmitted(false);
      setIsForgotModalOpen(false);
      setForgotEmail('');
    }, 2500);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* CỘT TRÁI (5 COLS): BẢNG THƯƠNG HIỆU & PHÁC HỌA ĐÀ NẴNG */}
        <div className="hidden lg:flex lg:col-span-5 bg-slate-50 border-r border-slate-200 p-8 flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <RadixLogo size={34} showSubtitle={false} />
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-teal-700">
                TP. Đà Nẵng
              </span>
            </div>

            <div>
              <h2 className="text-xl font-headline font-extrabold text-slate-900 leading-snug tracking-tight">
                Kết nối thợ sửa chữa chuẩn xác trong 15–30 phút
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Hệ thống điều phối kỹ thuật viên điện, nước, điều hòa đã qua thẩm định pháp lý 3 tầng tại 6 quận trung tâm.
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

          {/* 3 Cam kết xác thực */}
          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200/70 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <div>
                <strong className="text-slate-900 block">Ghép thợ tự động GPS + MCDM</strong>
                <span className="text-[11px] text-slate-500">
                  Xếp hạng theo khoảng cách, uy tín và độ sẵn sàng dưới 3 giây.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200/70 text-teal-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <QrCode className="w-3.5 h-3.5" />
              </div>
              <div>
                <strong className="text-slate-900 block">Nghiệm thu Tiền mặt &amp; VietQR 24/7</strong>
                <span className="text-[11px] text-slate-500">
                  Biểu phí niêm yết công khai, xuất biên lai điện tử sau sửa.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div>
                <strong className="text-slate-900 block">Bảo hành điện tử 30 ngày</strong>
                <span className="text-[11px] text-slate-500">
                  Tự động kích hoạt mã phiếu RADIX Care ngay khi hoàn tất đơn.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (7 COLS): FORM ĐĂNG NHẬP GỌN SẠCH */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto space-y-6">
            {/* Logo mobile + Thanh chuyển tab Đăng nhập | Đăng ký */}
            <div className="space-y-4">
              <div className="lg:hidden">
                <RadixLogo size={32} showSubtitle={false} />
              </div>

              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-bold">
                <div className="py-2 text-center rounded-lg bg-white text-blue-700 shadow-2xs">
                  Đăng nhập
                </div>
                <Link
                  to="/register"
                  className="py-2 text-center rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Đăng ký tài khoản
                </Link>
              </div>
            </div>

            {/* Heading */}
            <div>
              <h1 className="text-2xl font-headline font-black text-slate-900 tracking-tight">
                Đăng nhập tài khoản
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Nhập thông tin tài khoản để truy cập hệ thống điều phối dịch vụ RADIX.
              </p>
            </div>

            {/* Redirect Notice when redirected from Guest action */}
            {redirectParam && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                Vui lòng <strong>đăng nhập tài khoản</strong> để đặt lịch sửa chữa, gọi thợ cấp tốc và kích hoạt bảo hành điện tử 30 ngày.
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                  htmlFor="username"
                >
                  Tên đăng nhập hoặc Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Nhập tên đăng nhập hoặc email..."
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    className="block text-xs font-semibold text-slate-700"
                    htmlFor="password"
                  >
                    Mật khẩu
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(true)}
                    className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Nhập mật khẩu tài khoản..."
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none transition-all"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm transition-colors shadow-sm flex items-center justify-center gap-2 mt-2"
              >
                <span>{isSubmitting ? 'Đang xác thực...' : 'Đăng nhập hệ thống'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Footer Note */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
              <span>Chưa có tài khoản RADIX?</span>
              <Link
                to="/register"
                className="text-blue-600 hover:text-blue-700 hover:underline font-bold"
              >
                Tạo tài khoản mới →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Quên Mật Khẩu */}
      <Modal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        title="Khôi phục mật khẩu tài khoản"
        maxWidth="max-w-md"
      >
        {forgotSubmitted ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">
              Đã gửi liên kết khôi phục!
            </h4>
            <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
              Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến email{' '}
              <strong>{forgotEmail}</strong>. Vui lòng kiểm tra hộp thư.
            </p>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Nhập địa chỉ email đã đăng ký. Hệ thống sẽ gửi mã xác nhận và liên kết đặt lại mật khẩu mới cho bạn.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Địa chỉ email
              </label>
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
              >
                Gửi mã xác nhận
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
