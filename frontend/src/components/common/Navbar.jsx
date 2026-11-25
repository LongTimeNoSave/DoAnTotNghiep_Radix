import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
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
  Heart
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Navbar = () => {
  const { currentUser, role, switchRole, logout, isAuthenticated } = useAuth();
  const { favoriteTechIds } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleRoleChange = (newRole) => {
    switchRole(newRole);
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200">
      {/* Top Banner Demo Bar - Dành cho hội đồng chấm thi và demo tiện lợi */}
      <div className="bg-zinc-900 text-zinc-300 px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-zinc-300 font-medium hidden sm:inline">Chế độ Demo Đồ án:</span>
          <span className="text-white font-semibold">Chuyển đổi vai trò người dùng tức thì:</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleRoleChange('customer')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              role === 'customer'
                ? 'bg-blue-600 text-white font-semibold'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Khách hàng</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange('technician')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              role === 'technician'
                ? 'bg-amber-600 text-white font-semibold'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Thợ sửa chữa</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange('admin')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              role === 'admin'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Quản trị</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange('guest')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              role === 'guest'
                ? 'bg-zinc-600 text-white font-semibold'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
            }`}
          >
            <span>Vãng lai</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm group-hover:bg-blue-700 transition-colors">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-zinc-900">RADIX</span>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-1.5 py-0.5 rounded">
                  Repair
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 hidden sm:block leading-none">Kết nối thợ sửa chữa gia đình</p>
            </div>
          </Link>

          {/* Desktop Navigation Links theo Role */}
          <nav className="hidden lg:flex items-center gap-1">
            {role === 'customer' && (
              <>
                <Link
                  to="/"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/') ? 'text-blue-600 bg-blue-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Trang chủ
                </Link>
                <Link
                  to="/matching"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/matching') ? 'text-blue-600 bg-blue-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Đăng yêu cầu & Tìm thợ</span>
                </Link>
                <Link
                  to="/technicians"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/technicians') ? 'text-blue-600 bg-blue-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Search className="w-4 h-4" />
                  <span>Tìm theo tên</span>
                </Link>
                <Link
                  to="/favorites"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/favorites') ? 'text-rose-600 bg-rose-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isActive('/favorites') ? 'fill-rose-500 text-rose-500' : 'text-rose-500'}`} />
                  <span>Thợ yêu thích</span>
                  {favoriteTechIds.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                      {favoriteTechIds.length}
                    </span>
                  )}
                </Link>
                <Link
                  to="/my-orders"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/my-orders') ? 'text-blue-600 bg-blue-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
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
                    isActive('/worker/dashboard') ? 'text-amber-700 bg-amber-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  <span>Bàn làm việc Thợ</span>
                </Link>
                <Link
                  to="/worker/profile"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/worker/profile') ? 'text-amber-700 bg-amber-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Hồ sơ chuyên môn & Vùng làm việc</span>
                </Link>
              </>
            )}

            {role === 'admin' && (
              <>
                <Link
                  to="/admin/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/dashboard') ? 'text-indigo-600 bg-indigo-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Thống kê</span>
                </Link>
                <Link
                  to="/admin/approvals"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/approvals') ? 'text-indigo-600 bg-indigo-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Duyệt hồ sơ thợ</span>
                </Link>
                <Link
                  to="/admin/users-services"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/admin/users-services') ? 'text-indigo-600 bg-indigo-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <span>User & Dịch vụ</span>
                </Link>
                <Link
                  to="/admin/algorithm"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/algorithm') ? 'text-indigo-600 bg-indigo-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>Trọng số Matching</span>
                </Link>
                <Link
                  to="/admin/disputes"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/disputes') ? 'text-indigo-600 bg-indigo-50 font-semibold' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Khiếu nại & Đánh giá</span>
                </Link>
              </>
            )}

            {role === 'guest' && (
              <>
                <Link to="/" className="px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:text-zinc-900">
                  Trang chủ
                </Link>
                <Link to="/technicians" className="px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:text-zinc-900">
                  Tìm thợ theo tên
                </Link>
                <Link to="/matching" className="px-3 py-2 rounded-lg text-sm font-medium text-blue-600 hover:text-blue-700 font-semibold">
                  Đặt thợ ngay
                </Link>
                <Link to="/register?role=technician" className="px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:text-zinc-900">
                  Đăng ký thợ đối tác
                </Link>
              </>
            )}
          </nav>

          {/* User Section (Right) */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-zinc-100 transition-colors"
                >
                  <img
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                    alt={currentUser?.fullName}
                    className="w-8 h-8 rounded-lg object-cover border border-zinc-200"
                  />
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-zinc-900 leading-tight">
                      {currentUser?.fullName}
                    </p>
                    <span className="text-[10px] text-zinc-500 capitalize">
                      {role === 'customer' ? 'Khách hàng' : role === 'technician' ? 'Kỹ thuật viên' : 'Admin'}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-zinc-400" />
                </button>

                {/* Dropdown */}
                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-zinc-200 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-zinc-100">
                      <p className="text-xs font-semibold text-zinc-900">{currentUser?.fullName}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{currentUser?.email}</p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                    >
                      <User className="w-4 h-4 text-zinc-400" />
                      <span>Hồ sơ cá nhân & Đổi mật khẩu</span>
                    </Link>

                    {role === 'customer' && (
                      <Link
                        to="/my-orders"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                      >
                        <ClipboardList className="w-4 h-4 text-zinc-400" />
                        <span>Đơn hàng của tôi</span>
                      </Link>
                    )}

                    <div className="border-t border-zinc-100 my-1"></div>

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
                  className="px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:text-zinc-900 transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors shadow-sm"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile Menu Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-zinc-500 hover:bg-zinc-100"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-200 bg-white px-4 pt-2 pb-6 space-y-2">
          {role === 'customer' && (
            <>
              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Trang chủ
              </Link>
              <Link
                to="/matching"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-blue-600 bg-blue-50"
              >
                Đăng yêu cầu & Tìm thợ
              </Link>
              <Link
                to="/technicians"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Tìm thợ theo tên
              </Link>
              <Link
                to="/favorites"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                Thợ yêu thích ({favoriteTechIds.length})
              </Link>
              <Link
                to="/my-orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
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
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-amber-700 bg-amber-50"
              >
                Bàn làm việc Thợ
              </Link>
              <Link
                to="/worker/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Hồ sơ chuyên môn & Vùng hoạt động
              </Link>
            </>
          )}

          {role === 'admin' && (
            <>
              <Link
                to="/admin/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Thống kê & Báo cáo
              </Link>
              <Link
                to="/admin/approvals"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Duyệt hồ sơ thợ
              </Link>
              <Link
                to="/admin/users-services"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Quản lý User & Dịch vụ
              </Link>
              <Link
                to="/admin/algorithm"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Cấu hình trọng số Matching
              </Link>
              <Link
                to="/admin/disputes"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Xử lý khiếu nại & Đánh giá
              </Link>
            </>
          )}

          <div className="pt-2 border-t border-zinc-100">
            <Link
              to="/profile"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Hồ sơ cá nhân & Đổi mật khẩu
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
