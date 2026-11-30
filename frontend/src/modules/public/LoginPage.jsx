import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../../components/common/Modal';
import { RadixLogo } from '../../components/common/RadixLogo';
import { Wrench, User, Shield, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [username, setUsername] = useState('quochuy');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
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

    const res = await login(username, password);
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

  const handleFillDemo = (demoRole) => {
    if (demoRole === 'customer') {
      setUsername('quochuy');
      setPassword('password123');
    } else if (demoRole === 'technician') {
      setUsername('vantuan_tech');
      setPassword('password123');
    } else if (demoRole === 'admin') {
      setUsername('admin');
      setPassword('password123');
    }
    setError('');
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setForgotSubmitted(true);
    setTimeout(() => {
      setForgotSubmitted(false);
      setIsForgotModalOpen(false);
      setForgotEmail('');
    }, 2500);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex bg-slate-50 text-slate-900">
      {/* Cột trái: Form đăng nhập */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-20 bg-white border-r border-slate-200">
        <div className="w-full max-w-sm space-y-6">
          {/* Header */}
          <div>
            <div className="mb-4">
              <RadixLogo size={36} showSubtitle={false} />
            </div>
            <h1 className="text-2xl font-headline font-bold tracking-tight text-slate-900">Đăng nhập tài khoản</h1>
            <p className="text-sm text-slate-500 mt-1">
              Truy cập hệ thống điều phối thợ và theo dõi dịch vụ tại TP. Đà Nẵng.
            </p>
          </div>

          {/* Redirect Notice when redirected from Guest action */}
          {redirectParam && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
              Vui lòng <strong>đăng nhập tài khoản</strong> để thực hiện gọi thợ, đặt lịch sửa chữa và kích hoạt bảo hành điện tử 30 ngày.
            </div>
          )}

          {/* Quick Demo Credentials Box */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2">
            <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wide block">
              Điền nhanh tài khoản Demo để kiểm thử:
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleFillDemo('customer')}
                className="py-1.5 px-2 rounded-lg bg-white border border-blue-200 hover:border-blue-400 text-xs font-semibold text-blue-700 transition-colors shadow-2xs flex items-center justify-center gap-1"
              >
                <User className="w-3 h-3" />
                <span>Khách</span>
              </button>
              <button
                type="button"
                onClick={() => handleFillDemo('technician')}
                className="py-1.5 px-2 rounded-lg bg-white border border-blue-200 hover:border-blue-400 text-xs font-semibold text-amber-700 transition-colors shadow-2xs flex items-center justify-center gap-1"
              >
                <Wrench className="w-3 h-3" />
                <span>Thợ</span>
              </button>
              <button
                type="button"
                onClick={() => handleFillDemo('admin')}
                className="py-1.5 px-2 rounded-lg bg-white border border-blue-200 hover:border-blue-400 text-xs font-semibold text-blue-700 transition-colors shadow-2xs flex items-center justify-center gap-1"
              >
                <Shield className="w-3 h-3" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5" htmlFor="username">
                Tên đăng nhập / Email
              </label>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ví dụ: quochuy hoặc email@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide" htmlFor="password">
                  Mật khẩu
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Quên mật khẩu?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm flex items-center justify-center gap-2 mt-2"
            >
              <Lock className="w-4 h-4" />
              <span>Đăng nhập</span>
            </button>
          </form>

          {/* Bottom link */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Chưa có tài khoản?{' '}
              <Link to="/register" className="text-blue-600 hover:underline font-semibold">
                Đăng ký tài khoản mới
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Cột phải: Quảng bá dịch vụ */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 items-end p-12 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=80"
          alt="Kỹ thuật viên sửa chữa tại nhà RADIX Đà Nẵng"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent"></div>
        <div className="relative z-10 max-w-md text-white space-y-3">
          <span className="px-3 py-1 rounded-full bg-teal-500/20 backdrop-blur-md text-teal-200 text-xs font-semibold border border-teal-400/30">
            Nền tảng dịch vụ tại nhà Đà Nẵng
          </span>
          <h2 className="text-2xl font-headline font-bold tracking-tight leading-snug">
            Kết nối đội ngũ thợ điện, nước và điện lạnh đã qua kiểm định tay nghề
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Quy trình khép kín: Đăng yêu cầu, thuật toán xếp hạng thợ gần nhất, chat trực tiếp và nghiệm thu bảo hành điện tử 30 ngày.
          </p>
        </div>
      </div>

      {/* Modal Quên Mật Khẩu */}
      <Modal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        title="Khôi phục mật khẩu tài khoản"
      >
        {forgotSubmitted ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Đã gửi liên kết khôi phục!</h4>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến email <strong>{forgotEmail}</strong>. Vui lòng kiểm tra hộp thư.
            </p>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <p className="text-xs text-slate-600">
              Nhập địa chỉ email bạn đã dùng để đăng ký. Hệ thống sẽ gửi mã xác nhận và liên kết đặt lại mật khẩu mới.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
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
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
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
