import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    password: '',
    password2: '',
    role: 'customer',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Xoá lỗi khi user sửa field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrors({});
    setIsLoading(true);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/register/', formData);

      const { tokens, user } = response.data;

      // Tự động đăng nhập sau khi đăng ký
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user_email', user.username);

      navigate('/');
    } catch (err) {
      if (err.response && err.response.data) {
        const serverErrors = err.response.data;
        const parsed = {};
        for (const key in serverErrors) {
          if (Array.isArray(serverErrors[key])) {
            parsed[key] = serverErrors[key].join(' ');
          } else {
            parsed[key] = serverErrors[key];
          }
        }
        setErrors(parsed);
      } else {
        setErrors({ general: 'Đã có lỗi xảy ra. Vui lòng thử lại.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (fieldName) =>
    `w-full px-3.5 py-2.5 rounded-lg bg-white border ${
      errors[fieldName] ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-zinc-300 focus:border-blue-600 focus:ring-blue-600'
    } text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-1 outline-none transition-colors`;

  return (
    <div className="min-h-screen flex bg-zinc-50 text-zinc-900 antialiased">
      {/* Cột trái: Banner thông điệp nghiệp vụ */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-zinc-900 items-end p-12 overflow-hidden">
        <img
          src="/banner.jpg"
          alt="Đội ngũ kỹ thuật viên sửa chữa gia đình"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent"></div>
        <div className="relative z-10 max-w-md text-white space-y-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-white/10 backdrop-blur-sm border border-white/15 text-xs font-medium text-zinc-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            Hợp tác & Dịch vụ gia đình
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white leading-snug">
            Cộng tác cùng mạng lưới kỹ thuật viên chuyên nghiệp
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Đăng ký để gọi thợ tận nơi trong 15 phút hoặc tham gia đối tác nhận việc với thu nhập ổn định và quy trình điều phối minh bạch.
          </p>
        </div>
      </div>

      {/* Cột phải: Form đăng ký */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16 bg-white border-l border-zinc-200 overflow-y-auto">
        <div className="w-full max-w-md py-6">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                R
              </div>
              <span className="text-xl font-bold tracking-tight text-zinc-900">RADIX <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Repair</span></span>
            </div>
            <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Tạo tài khoản mới</h1>
            <p className="text-sm text-zinc-600 mt-1">
              Đã có tài khoản?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">
                Đăng nhập ngay
              </Link>
            </p>
          </div>

          {/* Lỗi chung */}
          {errors.general && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Chọn vai trò */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-2">Vai trò tài khoản</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'customer' }))}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors flex items-center justify-center gap-2 ${
                    formData.role === 'customer'
                      ? 'border-blue-600 bg-blue-50/60 text-blue-700 font-semibold'
                      : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">person</span>
                  Khách hàng
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'technician' }))}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors flex items-center justify-center gap-2 ${
                    formData.role === 'technician'
                      ? 'border-blue-600 bg-blue-50/60 text-blue-700 font-semibold'
                      : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">engineering</span>
                  Thợ sửa chữa
                </button>
              </div>
            </div>

            {/* Họ + Tên */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="last_name">Họ</label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  required
                  className={inputClass('last_name')}
                  value={formData.last_name}
                  onChange={handleChange}
                  placeholder="Nguyễn"
                />
                {errors.last_name && <p className="text-red-600 text-xs mt-1">{errors.last_name}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="first_name">Tên</label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  required
                  className={inputClass('first_name')}
                  value={formData.first_name}
                  onChange={handleChange}
                  placeholder="Văn A"
                />
                {errors.first_name && <p className="text-red-600 text-xs mt-1">{errors.first_name}</p>}
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="reg-username">Tên đăng nhập</label>
              <input
                id="reg-username"
                name="username"
                type="text"
                required
                className={inputClass('username')}
                value={formData.username}
                onChange={handleChange}
                placeholder="nguyenvana"
              />
              {errors.username && <p className="text-red-600 text-xs mt-1">{errors.username}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                className={inputClass('email')}
                value={formData.email}
                onChange={handleChange}
                placeholder="email@example.com"
              />
              {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Số điện thoại */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="reg-phone">Số điện thoại</label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                className={inputClass('phone')}
                value={formData.phone}
                onChange={handleChange}
                placeholder="0912 345 678"
              />
              {errors.phone && <p className="text-red-600 text-xs mt-1">{errors.phone}</p>}
            </div>

            {/* Mật khẩu */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="reg-password">Mật khẩu</label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  required
                  className={inputClass('password')}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
                {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1" htmlFor="reg-password2">Xác nhận mật khẩu</label>
                <input
                  id="reg-password2"
                  name="password2"
                  type="password"
                  required
                  className={inputClass('password2')}
                  value={formData.password2}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
                {errors.password2 && <p className="text-red-600 text-xs mt-1">{errors.password2}</p>}
              </div>
            </div>

            {/* Nút đăng ký */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors shadow-sm mt-3 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <span>Đang xử lý...</span>
                </>
              ) : (
                'Đăng ký tài khoản'
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-zinc-500 text-xs mt-5">
            Bằng việc đăng ký, bạn đồng ý với{' '}
            <a href="#" className="text-blue-600 hover:underline">Điều khoản dịch vụ</a>
            {' '}và{' '}
            <a href="#" className="text-blue-600 hover:underline">Chính sách bảo mật</a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
