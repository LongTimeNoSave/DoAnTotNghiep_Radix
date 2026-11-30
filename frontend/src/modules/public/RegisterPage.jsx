import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { RadixLogo } from '../../components/common/RadixLogo';
import { Wrench, User, AlertCircle, CheckCircle2, MapPin } from 'lucide-react';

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
    address: 'Quận Hải Châu, TP. Đà Nẵng'
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { registerUser } = useAuth();
  const { upsertWorkerProfile, registerUserInAdminList } = useApp();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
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

    if (formData.password.length < 8) {
      setError('Mật khẩu phải có độ dài tối thiểu từ 8 ký tự.');
      return;
    }

    setIsSubmitting(true);
    const res = await registerUser({ ...formData, role });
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
        fullName: formData.fullName,
        phone: formData.phone,
        address: formData.address,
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
            proofImageUrl:
              'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
            verified: false,
          },
        ],
        approvalStatus: 'pending',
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
    <div className="min-h-[calc(100vh-64px)] flex bg-slate-50 text-slate-900">
      {/* Banner trái */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 items-end p-12 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80"
          alt="Đăng ký hệ thống RADIX Repair Đà Nẵng"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent"></div>
        <div className="relative z-10 max-w-md text-white space-y-3">
          <span className="px-3 py-1 rounded-full bg-teal-600/80 backdrop-blur-md text-xs font-semibold">
            Đăng ký tài khoản hệ thống Đà Nẵng
          </span>
          <h2 className="text-2xl font-headline font-bold tracking-tight leading-snug">
            {role === 'customer'
              ? 'Trải nghiệm dịch vụ gọi thợ sửa chữa gia đình an tâm, tiện lợi'
              : 'Gia nhập mạng lưới thợ lành nghề với thu nhập minh bạch và công việc ổn định'}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Hỗ trợ kết nối hai chiều: Khách hàng nhanh chóng tìm được thợ có tay nghề cao trong bán kính gần; Thợ dễ dàng tiếp nhận đơn và quản lý thu nhập.
          </p>
        </div>
      </div>

      {/* Cột phải: Form đăng ký */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white border-l border-slate-200 overflow-y-auto">
        <div className="w-full max-w-md space-y-5 py-4">
          <div>
            <div className="mb-3">
              <RadixLogo size={36} showSubtitle={false} />
            </div>
            <h1 className="text-2xl font-headline font-bold tracking-tight text-slate-900">Tạo tài khoản mới</h1>
            <p className="text-sm text-slate-500 mt-1">
              Đã có tài khoản?{' '}
              <Link to="/login" className="text-blue-600 hover:underline font-semibold">
                Đăng nhập ngay
              </Link>
            </p>
          </div>

          {/* Chọn vai trò */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
              Bạn tham gia với vai trò:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  role === 'customer'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-1 ring-blue-600'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className={`p-2 rounded-lg ${role === 'customer' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Khách hàng</div>
                  <div className="text-[11px] text-slate-500">Cần tìm thợ sửa chữa</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('technician')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  role === 'technician'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 ring-1 ring-amber-600'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className={`p-2 rounded-lg ${role === 'technician' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Thợ sửa chữa</div>
                  <div className="text-[11px] text-slate-500">Đối tác nhận việc</div>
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
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1" htmlFor="fullName">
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1" htmlFor="email">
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1" htmlFor="phone">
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1" htmlFor="username">
                    Tên đăng nhập
                  </label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="nguyenvanan"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1" htmlFor="address">
                    Khu vực tại Đà Nẵng
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="address"
                      name="address"
                      type="text"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Quận Hải Châu, TP. Đà Nẵng"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1" htmlFor="password">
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1" htmlFor="confirmPassword">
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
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
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-sm mt-3"
              >
                {isSubmitting ? 'Đang khởi tạo tài khoản...' : 'Đăng ký tài khoản'}
              </button>
            </form>
          )}

          <p className="text-center text-slate-400 text-xs pt-2">
            Bằng việc đăng ký, bạn đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của RADIX Platform.
          </p>
        </div>
      </div>
    </div>
  );
};
