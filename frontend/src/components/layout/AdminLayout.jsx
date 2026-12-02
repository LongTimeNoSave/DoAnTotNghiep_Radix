import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { RadixLogo } from '../common/RadixLogo';
import { ThemeLangControls } from '../common/ThemeLangControls';
import { AIChatWidget } from '../common/AIChatWidget';
import {
  LayoutDashboard,
  UserCheck,
  Layers,
  Users,
  Sliders,
  AlertTriangle,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Home,
  Maximize2,
  Minimize2,
  ExternalLink,
  Radar,
  User,
  Wrench,
  Shield,
  LogOut,
  MapPin,
  Plus,
  Activity
} from 'lucide-react';

const BREADCRUMB_MAP = {
  '/admin/dashboard': 'Bảng điều khiển',
  '/admin/approvals': 'Thẩm định hồ sơ thợ',
  '/admin/users-services': 'Người dùng & Bảng giá',
  '/admin/algorithm': 'Trọng số Matching (MCDM)',
  '/admin/disputes': 'Khiếu nại & Đánh giá',
};

export const AdminLayout = () => {
  const { currentUser, role, switchRole, logout } = useAuth();
  const { technicians, disputes, orders, isBackendOnline, refreshBackendData } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    refreshBackendData?.();
  }, [location.pathname]);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const pendingTechs = technicians.filter((t) => t.approvalStatus === 'pending');
  const openDisputes = disputes.filter((d) => d.status !== 'resolved');
  const totalAlerts = pendingTechs.length + openDisputes.length;

  const handleRoleChange = (newRole) => {
    switchRole(newRole);
    setIsMobileDrawerOpen(false);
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

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalSearch.trim().toLowerCase();
    if (!q) return;
    if (q.includes('khiếu nại') || q.includes('dsp') || q.includes('đánh giá')) {
      navigate('/admin/disputes');
    } else if (q.includes('trọng số') || q.includes('mcdm') || q.includes('w1')) {
      navigate('/admin/algorithm');
    } else if (q.includes('giá') || q.includes('danh mục') || q.includes('user')) {
      navigate('/admin/users-services');
    } else {
      navigate('/admin/approvals');
    }
  };

  const isNavActive = (path, queryTab) => {
    if (location.pathname !== path) return false;
    if (!queryTab) return true;
    const params = new URLSearchParams(location.search);
    const currentTab = params.get('tab') || 'categories';
    return currentTab === queryTab;
  };

  const currentCrumb = BREADCRUMB_MAP[location.pathname] || 'Bảng điều khiển';

  const navGroups = [
    {
      title: 'Tổng quan',
      items: [
        {
          label: 'Bảng điều khiển',
          to: '/admin/dashboard',
          icon: LayoutDashboard,
          active: isNavActive('/admin/dashboard'),
          badge: totalAlerts > 0 ? String(totalAlerts) : null,
          badgeTone: 'rose',
        },
      ],
    },
    {
      title: 'Vận hành dịch vụ',
      items: [
        {
          label: 'Duyệt hồ sơ thợ',
          to: '/admin/approvals',
          icon: UserCheck,
          active: isNavActive('/admin/approvals'),
          badge: pendingTechs.length > 0 ? String(pendingTechs.length) : null,
          badgeTone: 'amber',
        },
        {
          label: 'Danh mục & Bảng giá',
          to: '/admin/users-services?tab=categories',
          icon: Layers,
          active: isNavActive('/admin/users-services', 'categories'),
        },
        {
          label: 'Tài khoản người dùng',
          to: '/admin/users-services?tab=users',
          icon: Users,
          active: isNavActive('/admin/users-services', 'users'),
        },
      ],
    },
    {
      title: 'Thuật toán & Chất lượng',
      items: [
        {
          label: 'Trọng số Matching',
          to: '/admin/algorithm',
          icon: Sliders,
          active: isNavActive('/admin/algorithm'),
          badge: 'MCDM',
          badgeTone: 'teal',
        },
        {
          label: 'Khiếu nại & Đánh giá',
          to: '/admin/disputes',
          icon: AlertTriangle,
          active: isNavActive('/admin/disputes'),
          badge: openDisputes.length > 0 ? String(openDisputes.length) : null,
          badgeTone: 'rose',
        },
      ],
    },
    {
      title: 'Liên kết cổng ngoài',
      items: [
        {
          label: 'Điều phối trực tiếp',
          to: '/matching',
          icon: Radar,
          active: false,
        },
        {
          label: 'Trang chủ khách hàng',
          to: '/',
          icon: ExternalLink,
          active: false,
        },
      ],
    },
  ];

  const renderBadgeClass = (tone) => {
    if (tone === 'rose') return 'bg-rose-100 text-rose-700';
    if (tone === 'amber') return 'bg-amber-100 text-amber-800';
    if (tone === 'teal') return 'bg-teal-50 text-teal-700 border border-teal-200/80';
    return 'bg-slate-100 text-slate-700';
  };

  const renderSidebarContent = (mobile = false) => (
    <div className="flex flex-col h-full bg-white select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-200/80 flex items-center justify-between gap-2 flex-shrink-0">
        <Link
          to="/admin/dashboard"
          onClick={() => mobile && setIsMobileDrawerOpen(false)}
          className="flex items-center gap-2.5 min-w-0"
        >
          <RadixLogo size={32} showSubtitle={false} />
        </Link>
        {mobile && (
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-label="Đóng menu"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {navGroups.map((group) => (
          <div key={group.title}>
            {(!isSidebarCollapsed || mobile) && (
              <p className="px-3 mb-2 text-[11px] font-medium text-slate-400">
                {group.title}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const IconComp = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => mobile && setIsMobileDrawerOpen(false)}
                    title={isSidebarCollapsed && !mobile ? item.label : undefined}
                    className={`group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13px] transition-colors ${
                      item.active
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IconComp
                        className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                          item.active
                            ? 'text-blue-600'
                            : 'text-slate-400 group-hover:text-slate-700'
                        }`}
                      />
                      {(!isSidebarCollapsed || mobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </div>

                    {(!isSidebarCollapsed || mobile) && item.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold leading-none ${renderBadgeClass(
                          item.badgeTone
                        )}`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Engine Status Card */}
      {(!isSidebarCollapsed || mobile) && (
        <div className="p-4 border-t border-slate-100">
          <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Activity className="w-3.5 h-3.5 text-teal-600" />
                <span>Trạm Điều phối</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                {isBackendOnline ? 'PostGIS Live' : 'Local Sync'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Phạm vi quét bán kính 15 km toàn TP. Đà Nẵng · {orders.length} đơn đang lưu trữ
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-slate-900 antialiased font-sans">
      {/* Top Demo Role Switcher Bar (Preserved per Project Architecture) */}
      <div className="bg-slate-900 text-slate-300 px-4 py-1.5 text-xs border-b border-slate-800 z-40">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-teal-400"></span>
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
                  ? 'bg-blue-700 text-white font-semibold'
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
                  ? 'bg-teal-600 text-white font-semibold'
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
                role === 'admin' || location.pathname.startsWith('/admin')
                  ? 'bg-amber-600 text-white font-semibold'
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

      {/* Main Dashboard Shell: Left Sidebar + Right Workspace */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:block flex-shrink-0 border-r border-slate-200/80 bg-white transition-[width] duration-200 ${
            isSidebarCollapsed ? 'w-[76px]' : 'w-64'
          }`}
        >
          <div className="sticky top-0 h-[calc(100vh-33px)]">
            {renderSidebarContent(false)}
          </div>
        </aside>

        {/* Mobile / Tablet Drawer */}
        {isMobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
              onClick={() => setIsMobileDrawerOpen(false)}
            />
            <div className="relative z-10 w-64 max-w-[85vw] h-full bg-white shadow-xl">
              {renderSidebarContent(true)}
            </div>
          </div>
        )}

        {/* Right Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top White Toolbar (Xeloro Style) */}
          <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
            {/* Left Controls: Toggle + Create Quick Action + Search */}
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth >= 1024) {
                    setIsSidebarCollapsed((prev) => !prev);
                  } else {
                    setIsMobileDrawerOpen(true);
                  }
                }}
                aria-label="Thu gọn hoặc mở thanh bên"
                className="w-9 h-9 rounded-lg border border-slate-200/90 hover:bg-slate-50 text-slate-600 flex items-center justify-center flex-shrink-0 transition-colors"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Quick Create Dropdown */}
              <div className="relative hidden sm:block flex-shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateMenuOpen((v) => !v);
                    setIsNotifOpen(false);
                    setIsProfileOpen(false);
                  }}
                  className="h-9 px-3.5 rounded-lg border border-slate-200/90 hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-500" />
                  <span>Tác vụ nhanh</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isCreateMenuOpen && (
                  <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-50">
                    <Link
                      to="/admin/users-services?tab=categories"
                      onClick={() => setIsCreateMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Layers className="w-4 h-4 text-blue-600" />
                      <span>Thêm danh mục &amp; Giá chuẩn</span>
                    </Link>
                    <Link
                      to="/admin/approvals"
                      onClick={() => setIsCreateMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <UserCheck className="w-4 h-4 text-teal-600" />
                      <span>Duyệt hồ sơ thợ ({pendingTechs.length})</span>
                    </Link>
                    <Link
                      to="/admin/algorithm"
                      onClick={() => setIsCreateMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Sliders className="w-4 h-4 text-amber-600" />
                      <span>Tinh chỉnh trọng số MCDM</span>
                    </Link>
                  </div>
                )}
              </div>

              {/* Search Input */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative flex-1 max-w-xs hidden md:block"
              >
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Tìm thợ, danh mục, khiếu nại..."
                  className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-50/90 border border-slate-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 transition-colors"
                />
              </form>
            </div>

            {/* Right Controls: Region Pill + Notifications + Fullscreen + Profile */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/80 bg-slate-50/70 text-xs font-medium text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>TP. Đà Nẵng</span>
              </div>

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsNotifOpen((v) => !v);
                    setIsCreateMenuOpen(false);
                    setIsProfileOpen(false);
                  }}
                  aria-label="Thông báo vận hành"
                  className="relative w-9 h-9 rounded-lg border border-slate-200/80 hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {totalAlerts > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                      {totalAlerts}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white border border-slate-200 shadow-lg py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">
                        Cần xử lý ({totalAlerts})
                      </span>
                      <span className="text-[11px] text-slate-400">Hôm nay</span>
                    </div>
                    <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                      {pendingTechs.map((t) => (
                        <Link
                          key={t.id}
                          to="/admin/approvals"
                          onClick={() => setIsNotifOpen(false)}
                          className="block px-4 py-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <p className="text-xs font-medium text-slate-800">
                            Hồ sơ thợ mới: {t.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {t.specialty} · Đang chờ phê duyệt
                          </p>
                        </Link>
                      ))}
                      {openDisputes.map((d) => (
                        <Link
                          key={d.id}
                          to="/admin/disputes"
                          onClick={() => setIsNotifOpen(false)}
                          className="block px-4 py-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <p className="text-xs font-medium text-rose-700">
                            Khiếu nại #{d.id}: {d.issueType}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            Đơn {d.orderId} · Khách {d.customerName}
                          </p>
                        </Link>
                      ))}
                      {totalAlerts === 0 && (
                        <p className="px-4 py-5 text-center text-xs text-slate-500">
                          Không có cảnh báo tồn đọng
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Theme (Light/Dark) & Language (VN/EN) Switcher */}
              <ThemeLangControls compact />

              {/* Fullscreen Toggle */}
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label="Toàn màn hình"
                className="hidden sm:flex w-9 h-9 rounded-lg border border-slate-200/80 hover:bg-slate-50 text-slate-600 items-center justify-center transition-colors"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>

              {/* Admin User Profile */}
              <div className="relative pl-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen((v) => !v);
                    setIsNotifOpen(false);
                    setIsCreateMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 py-1 px-2 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <img
                    src={
                      role === 'admin' && currentUser?.avatar
                        ? currentUser.avatar
                        : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80'
                    }
                    alt="Quản trị viên"
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                  <span className="hidden sm:inline text-xs font-medium text-slate-800 max-w-[140px] truncate">
                    {role === 'admin' && currentUser?.fullName
                      ? currentUser.fullName
                      : 'Admin Đà Nẵng'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {currentUser?.fullName || 'Quản trị viên Hệ thống'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {currentUser?.email || 'admin@radix.vn'}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>Hồ sơ cá nhân</span>
                    </Link>
                    <Link
                      to="/"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      <span>Về Trang chủ dịch vụ</span>
                    </Link>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsProfileOpen(false);
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Main Content Workspace */}
          <main className="flex-1 px-4 sm:px-6 lg:px-7 py-5 max-w-[1600px] w-full mx-auto space-y-5">
            {/* Breadcrumb Bar (Xeloro Style: Home > Quản trị > Page) */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs text-slate-500"
            >
              <Link
                to="/admin/dashboard"
                className="text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Trang tổng quan"
              >
                <Home className="w-3.5 h-3.5" />
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              <span>Quản trị</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              <span className="text-slate-800 font-medium">{currentCrumb}</span>
            </nav>

            <div key={location.pathname} className="radix-page-enter">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <AIChatWidget />
    </div>
  );
};
