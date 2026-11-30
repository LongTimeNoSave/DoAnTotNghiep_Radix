import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { RadixLogo } from './RadixLogo';
import {
  Wrench,
  User,
  Shield,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Layers,
  Sparkles,
  ClipboardList,
  CheckCircle2,
  Sliders,
  AlertTriangle,
  UserCheck,
  Search,
  Heart,
  PhoneCall
} from 'lucide-react';

export const Navbar = () => {
  const { currentUser, role, switchRole, logout, isAuthenticated } = useAuth();
  const { favoriteTechIds } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleRoleChange = (newRole) => {
    switchRole(newRole);
    setIsMobileMenuOpen(false);
    if (newRole === 'technician') {
      navigate('/worker/dashboard');
    } else if (newRole === 'admin') {
      navigate('/admin/dashboard');
    } else if (newRole === 'customer') {
      navigate('/matching');
    } else {
      navigate('/');
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      {/* Top Demo Role Switcher Bar */}
      <div className="bg-slate-900 text-slate-300 px-4 py-1.5 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-teal-400 animate-pulse"></span>
            <span className="text-slate-400 font-medium hidden sm:inline">
              Chế độ Demo Đồ án:
            </span>
            <span className="text-white font-semibold">
              Chuyển nhanh vai trò kiểm thử:
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => handleRoleChange('customer')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
                role === 'customer'
                  ? 'bg-blue-700 text-white font-semibold shadow-2xs'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Khách hàng</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('technician')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
                role === 'technician'
                  ? 'bg-teal-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Thợ sửa chữa</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
                role === 'admin'
                  ? 'bg-amber-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Quản trị</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('guest')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                role === 'guest'
                  ? 'bg-slate-600 text-white font-semibold'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
              }`}
            >
              <span>Vãng lai</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="wrap max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="group">
            <RadixLogo size={36} />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 whitespace-nowrap">
            {role === 'customer' && (
              <>
                <Link
                  to="/"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Trang chủ
                </Link>
                <Link
                  to="/matching"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/matching')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>Đăng yêu cầu &amp; Matching</span>
                </Link>
                <Link
                  to="/technicians"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/technicians')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Search className="w-4 h-4" />
                  <span>Tìm theo tên</span>
                </Link>
                <Link
                  to="/favorites"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/favorites')
                      ? 'text-rose-600 bg-rose-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isActive('/favorites')
                        ? 'fill-rose-500 text-rose-500'
                        : 'text-rose-500'
                    }`}
                  />
                  <span>Thợ yêu thích</span>
                  {favoriteTechIds.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-100 text-rose-700">
                      {favoriteTechIds.length}
                    </span>
                  )}
                </Link>
                <Link
                  to="/my-orders"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/my-orders')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>Đơn hàng</span>
                </Link>
              </>
            )}

            {role === 'technician' && (
              <>
                <Link
                  to="/worker/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/worker/dashboard')
                      ? 'text-teal-700 bg-teal-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  <span>Bàn làm việc Thợ</span>
                </Link>
                <Link
                  to="/worker/profile"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/worker/profile')
                      ? 'text-teal-700 bg-teal-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Hồ sơ chuyên môn &amp; Khu vực</span>
                </Link>
              </>
            )}

            {role === 'admin' && (
              <>
                <Link
                  to="/admin/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/dashboard')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Thống kê</span>
                </Link>
                <Link
                  to="/admin/approvals"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/approvals')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Duyệt thợ</span>
                </Link>
                <Link
                  to="/admin/users-services"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/admin/users-services')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>User &amp; Bảng giá</span>
                </Link>
                <Link
                  to="/admin/algorithm"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/algorithm')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>Trọng số Matching</span>
                </Link>
                <Link
                  to="/admin/disputes"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/disputes')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Khiếu nại &amp; Đánh giá</span>
                </Link>
              </>
            )}

            {role === 'guest' && (
              <>
                <Link
                  to="/"
                  className={`px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive('/')
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Trang chủ
                </Link>
                <Link
                  to="/technicians"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Tìm thợ theo tên
                </Link>
                <Link
                  to="/matching"
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  Đặt thợ ngay
                </Link>
                <Link
                  to="/register?role=technician"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Trở thành Thợ đối tác
                </Link>
              </>
            )}
          </nav>

          {/* Right User / Auth Section */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-medium">
              <PhoneCall className="w-3.5 h-3.5 text-teal-600" />
              <span>Đà Nẵng 24/7</span>
            </span>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
                >
                  <img
                    src={
                      currentUser?.avatar ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
                    }
                    alt={currentUser?.fullName}
                    className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                  />
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 leading-tight max-w-[130px] truncate">
                      {currentUser?.fullName}
                    </p>
                    <span className="text-[10px] text-teal-700 font-semibold">
                      {role === 'customer'
                        ? 'Khách hàng'
                        : role === 'technician'
                        ? 'Kỹ thuật viên'
                        : 'Quản trị viên'}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900">
                        {currentUser?.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {currentUser?.email}
                      </p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>Hồ sơ cá nhân &amp; Đổi mật khẩu</span>
                    </Link>

                    {role === 'customer' && (
                      <>
                        <Link
                          to="/favorites"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Heart className="w-4 h-4 text-rose-500" />
                          <span>Thợ yêu thích ({favoriteTechIds.length})</span>
                        </Link>
                        <Link
                          to="/my-orders"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <ClipboardList className="w-4 h-4 text-slate-400" />
                          <span>Đơn hàng của tôi</span>
                        </Link>
                      </>
                    )}

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsUserDropdownOpen(false);
                        navigate('/login');
                      }}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/matching"
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors shadow-xs"
                >
                  Đặt thợ ngay
                </Link>
              </div>
            )}

            {/* Mobile / Tablet Hamburger */}
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-5 space-y-1.5">
          {role === 'customer' && (
            <>
              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Trang chủ
              </Link>
              <Link
                to="/matching"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-blue-700 bg-blue-50"
              >
                Đăng yêu cầu &amp; Tìm thợ
              </Link>
              <Link
                to="/technicians"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Tìm thợ theo tên
              </Link>
              <Link
                to="/favorites"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                Thợ yêu thích ({favoriteTechIds.length})
              </Link>
              <Link
                to="/my-orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Theo dõi đơn hàng
              </Link>
            </>
          )}

          {role === 'technician' && (
            <>
              <Link
                to="/worker/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-teal-700 bg-teal-50"
              >
                Bàn làm việc Thợ
              </Link>
              <Link
                to="/worker/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hồ sơ chuyên môn &amp; Khu vực
              </Link>
            </>
          )}

          {role === 'admin' && (
            <>
              <Link
                to="/admin/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-blue-700 bg-blue-50"
              >
                Dashboard Thống kê
              </Link>
              <Link
                to="/admin/approvals"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Duyệt hồ sơ thợ
              </Link>
              <Link
                to="/admin/users-services"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Quản lý User &amp; Bảng giá
              </Link>
              <Link
                to="/admin/algorithm"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Trọng số Matching (w1..w4)
              </Link>
              <Link
                to="/admin/disputes"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Khiếu nại &amp; Đánh giá
              </Link>
            </>
          )}

          {role === 'guest' && (
            <>
              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700"
              >
                Trang chủ
              </Link>
              <Link
                to="/technicians"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700"
              >
                Tìm thợ theo tên
              </Link>
              <Link
                to="/matching"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-blue-700 bg-blue-50"
              >
                Đặt thợ ngay
              </Link>
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700"
              >
                Đăng nhập
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};
