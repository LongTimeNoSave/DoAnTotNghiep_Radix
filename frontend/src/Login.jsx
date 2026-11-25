import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/token/', {
        username: username,  // Gửi tên đăng nhập thay vì email
        password: password
      });

      const { access, refresh } = response.data;
      
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user_email', username); // Lưu username vào biến này để App.jsx hiển thị
      
      navigate('/');
      
    } catch (err) {
      setError('Tài khoản hoặc mật khẩu không chính xác!');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 text-zinc-900 antialiased">
      {/* Cột trái: Form đăng nhập */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-20 bg-white border-r border-zinc-200">
        <div className="w-full max-w-sm">
          {/* Logo & Brand Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                R
              </div>
              <span className="text-xl font-bold tracking-tight text-zinc-900">RADIX <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Repair</span></span>
            </div>
            <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Đăng nhập tài khoản</h1>
            <p className="text-sm text-zinc-600 mt-1">
              Nhập thông tin xác thực để truy cập hệ thống điều phối và dịch vụ.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide mb-1.5" htmlFor="username">
                Tên đăng nhập
              </label>
              <input 
                id="username"
                type="text" 
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ví dụ: nguyenvana"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wide" htmlFor="password">
                  Mật khẩu
                </label>
                <a href="#" className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                  Quên mật khẩu?
                </a>
              </div>
              <input 
                id="password"
                type="password" 
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors shadow-sm mt-2"
            >
              Đăng nhập
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-zinc-200 text-center">
            <p className="text-xs text-zinc-600">
              Chưa có tài khoản?{' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">
                Tạo tài khoản mới
              </Link>
            </p>
          </div>
        </div>
      </div>
      
      {/* Cột phải: Khung ảnh & Thông điệp nghiệp vụ */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-zinc-900 items-end p-12 overflow-hidden">
        <img 
          src="/banner.jpg" 
          alt="Dịch vụ sửa chữa kỹ thuật tại nhà" 
          className="absolute inset-0 w-full h-full object-cover object-center opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent"></div>
        <div className="relative z-10 max-w-md text-white space-y-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-white/10 backdrop-blur-sm border border-white/15 text-xs font-medium text-zinc-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Hệ thống điều phối thợ trực tiếp
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white leading-snug">
            Kết nối thợ kỹ thuật tiêu chuẩn cho mọi gia đình
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Bảng giá dịch vụ niêm yết, thẩm định tay nghề thợ trước khi tiếp nhận, hỗ trợ bảo hành chính thức sau mỗi lần sửa chữa.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
