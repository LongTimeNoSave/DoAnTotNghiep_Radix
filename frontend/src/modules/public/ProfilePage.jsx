import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Phone, MapPin, KeyRound, CheckCircle2, Shield } from 'lucide-react';

export const ProfilePage = () => {
  const { currentUser, updateProfile, changePassword, role } = useAuth();

  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    avatar: currentUser?.avatar || ''
  });

  const [passData, setPassData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [infoSaved, setInfoSaved] = useState(false);
  const [passSaved, setPassSaved] = useState(false);
  const [passError, setPassError] = useState('');

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    updateProfile(formData);
    setInfoSaved(true);
    setTimeout(() => setInfoSaved(false), 3000);
  };

  const handlePassSubmit = async (e) => {
    e.preventDefault();
    setPassError('');

    if (passData.newPassword !== passData.confirmPassword) {
      setPassError('Mật khẩu mới không trùng khớp.');
      return;
    }

    if (passData.newPassword.length < 8) {
      setPassError('Mật khẩu mới tối thiểu 8 ký tự.');
      return;
    }

    const res = await changePassword(passData.oldPassword, passData.newPassword);
    if (!res.success) {
      setPassError(res.error || 'Không thể đổi mật khẩu.');
      return;
    }

    setPassSaved(true);
    setPassData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setTimeout(() => setPassSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Hồ sơ cá nhân &amp; Tài khoản</h1>
        <p className="text-sm text-slate-500 mt-1">
          Cập nhật thông tin định danh, địa chỉ nhận dịch vụ và quản trị bảo mật tài khoản.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Card Preview */}
        <div className="md:col-span-1 bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-4 h-fit">
          <div className="relative inline-block">
            <img
              src={formData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
              alt={formData.fullName}
              className="w-24 h-24 rounded-2xl object-cover mx-auto border-2 border-slate-200"
            />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900">{formData.fullName || 'Người dùng'}</h3>
            <p className="text-xs text-slate-500">{formData.email}</p>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 capitalize flex items-center gap-1">
              <Shield className="w-3 h-3" />
              {role === 'customer' ? 'Khách hàng' : role === 'technician' ? 'Kỹ thuật viên' : 'Quản trị viên'}
            </span>
          </div>

          <div className="text-left text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{formData.phone || 'Chưa cập nhật SĐT'}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
              <span className="leading-snug">{formData.address || 'Chưa cập nhật địa chỉ'}</span>
            </div>
          </div>
        </div>

        {/* Forms */}
        <div className="md:col-span-2 space-y-6">
          {/* Thông tin cơ bản */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <span>Thông tin cá nhân</span>
              </h3>
              {infoSaved && (
                <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Đã lưu thông tin
                </span>
              )}
            </div>

            <form onSubmit={handleInfoSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Họ và tên
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Địa chỉ thường trú / Điểm nhận thợ
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  URL ảnh đại diện (Avatar)
                </label>
                <input
                  type="url"
                  value={formData.avatar}
                  onChange={(e) => setFormData(prev => ({ ...prev, avatar: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-sm"
                >
                  Cập nhật hồ sơ
                </button>
              </div>
            </form>
          </div>

          {/* Đổi mật khẩu */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-slate-600" />
                <span>Đổi mật khẩu</span>
              </h3>
              {passSaved && (
                <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Đã cập nhật mật khẩu mới
                </span>
              )}
            </div>

            {passError && (
              <p className="text-xs text-rose-600 font-medium">{passError}</p>
            )}

            <form onSubmit={handlePassSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Mật khẩu hiện tại
                </label>
                <input
                  type="password"
                  required
                  value={passData.oldPassword}
                  onChange={(e) => setPassData(prev => ({ ...prev, oldPassword: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    value={passData.newPassword}
                    onChange={(e) => setPassData(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    value={passData.confirmPassword}
                    onChange={(e) => setPassData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors shadow-sm"
                >
                  Lưu mật khẩu mới
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
