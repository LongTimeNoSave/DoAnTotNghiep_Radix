import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Wrench, User, AlertCircle, CheckCircle2 } from 'lucide-react';

export const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'technician' ? 'technician' : 'customer';

  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: 'Quận 1, TP. Hồ Chí Minh'
  });
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName || !formData.email || !formData.password || !formData.phone) {
      setError('Vui lòng điền đầy đủ các trường thông tin bắt buộc.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Mật khẩu phải có độ dài tối thiểu từ 6 ký tự.');
      return;
    }

    // Giả lập tạo tài khoản thành công
    setIsSuccess(true);

    setTimeout(() => {
      login(formData.username || formData.email, formData.password);
      if (role === 'technician') {
        navigate('/worker/profile');
      } else {
        navigate('/matching');
      }
    }, 1500);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex bg-zinc-50 text-zinc-900">
      {/* Banner trái */}
      <div className="hidden lg:flex lg:w-1/2 bg-zinc-900 items-end p-12 relative overflow-hidden">
        <img
          src="/banner.jpg"
          alt="RADIX Repair Banner"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent"></div>
        <div className="relative z-10 max-w-md text-white space-y-3">
          <span className="px-3 py-1 rounded-full bg-blue-600/80 backdrop-blur-md text-xs font-semibold">
            Đăng ký tài khoản hệ thống
          </span>
          <h2 className="text-2xl font-bold tracking-tight leading-snug">
            {role === 'customer'
              ? 'Trải nghiệm dịch vụ gọi thợ sửa chữa gia đình an tâm, tiện lợi'
              : 'Gia nhập mạng lưới thợ lành nghề với thu nhập minh bạch và công việc ổn định'}
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Hỗ trợ kết nối hai chiều: Khách hàng nhanh chóng tìm được thợ có tay nghề cao trong bán kính gần; Thợ dễ dàng tiếp nhận đơn và quản lý thu nhập.
          </p>
        </div>
      </div>

      {/* Cột phải: Form đăng ký */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white border-l border-zinc-200 overflow-y-auto">
        <div className="w-full max-w-md space-y-5 py-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Wrench className="w-4 h-4" />
              </div>
              <span className="text-xl font-black tracking-tight text-zinc-900">RADIX</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Tạo tài khoản mới</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Đã có tài khoản?{' '}
              <Link to="/login" className="text-blue-600 hover:underline font-semibold">
                Đăng nhập ngay
              </Link>
            </p>
          </div>

          {/* Chọn vai trò */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-2">
              Bạn tham gia với vai trò:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  role === 'customer'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-1 ring-blue-600'
                    : 'border-zinc-200 hover:bg-zinc-50 text-zinc-700'
                }`}
              >
                <div className={`p-2 rounded-lg ${role === 'customer' ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-500'}`}>
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Khách hàng</div>
                  <div className="text-[11px] text-zinc-500">Cần tìm thợ sửa chữa</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('technician')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  role === 'technician'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 ring-1 ring-amber-600'
                    : 'border-zinc-200 hover:bg-zinc-50 text-zinc-700'
                }`}
              >
                <div className={`p-2 rounded-lg ${role === 'technician' ? 'bg-amber-600 text-white' : 'bg-zinc-100 text-zinc-500'}`}>
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Thợ sửa chữa</div>
                  <div className="text-[11px] text-zinc-500">Đối tác nhận việc</div>
                </div>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isSuccess ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-base font-bold text-emerald-900">Đăng ký thành công!</h3>
              <p className="text-xs text-emerald-700">
                Đang chuyển hướng vào hệ thống...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="fullName">
                  Họ và tên đầy đủ *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Ví dụ: Nguyễn Văn An"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="email">
                    Địa chỉ email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="phone">
                    Số điện thoại *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="0912 345 678"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="username">
                  Tên đăng nhập
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="nguyenvanan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="password">
                    Mật khẩu *
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="confirmPassword">
                    Nhập lại mật khẩu *
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>
              </div>

              {role === 'technician' && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
                  💡 <strong>Lưu ý đối tác Thợ:</strong> Sau khi đăng ký tài khoản, bạn sẽ được hướng dẫn bổ sung hồ sơ chuyên môn và chứng chỉ để Quản trị viên duyệt trước khi kích hoạt nhận việc.
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm mt-3"
              >
                Đăng ký tài khoản
              </button>
            </form>
          )}

          <p className="text-center text-zinc-400 text-xs pt-2">
            Bằng việc đăng ký, bạn đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của RADIX Platform.
          </p>
        </div>
      </div>
    </div>
  );
};
