import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { RadixLogo } from './RadixLogo';
import { ThemeLangControls } from './ThemeLangControls';
import { resolveAvatarSrc } from '../../utils/avatarUtils';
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
  Heart,
  PhoneCall,
  Bell
} from 'lucide-react';

export const Navbar = () => {
  const { currentUser, role, switchRole, logout, isAuthenticated } = useAuth();
  const { favoriteTechIds, orders, technicians, disputes, unreadChatItems, markChatAsRead } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState([]);
  const notifContainerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target)
      ) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Danh sách thông báo động theo đúng vai trò đang đăng nhập (ưu tiên tin nhắn chưa đọc lên đầu)
  const notifications = useMemo(() => {
    if (!isAuthenticated) return [];
    const list = [];

    if (Array.isArray(unreadChatItems) && unreadChatItems.length > 0) {
      unreadChatItems.forEach((chatItem) => {
        const previewText = chatItem.text
          ? chatItem.text
          : chatItem.imageUrl
          ? 'Đã gửi một ảnh hiện trường'
          : 'Bạn có tin nhắn mới';
        list.push({
          id: `chat-unread-${chatItem.orderId}-${chatItem.unreadCount}`,
          title: `${chatItem.unreadCount} tin nhắn mới từ ${chatItem.senderName}`,
          desc: `Đơn #${chatItem.orderNumber}: ${previewText}`,
          to:
            role === 'technician'
              ? `/worker/dashboard?chat=${chatItem.orderId}`
              : `/my-orders?chat=${chatItem.orderId}`,
          tone: 'blue',
          isChat: true,
          chatOrderId: chatItem.orderId,
        });
      });
    }

    if (role === 'customer') {
      const myOrders = orders.filter(
        (o) =>
          String(o.customerId) === String(currentUser?.id) ||
          o.customerName === currentUser?.fullName
      );
      myOrders.forEach((o) => {
        if (o.status === 'completed') {
          list.push({
            id: `cust-comp-${o.id}`,
            title: `Đơn #${o.orderNumber} chờ bạn nghiệm thu`,
            desc: `Thợ ${o.technicianName || ''} đã báo hoàn thành (${(
              o.finalPrice || 0
            ).toLocaleString('vi-VN')} đ). Thanh toán & kích hoạt BH 30 ngày.`,
            to: `/my-orders?order=${o.id}`,
            tone: 'emerald',
          });
        } else if (o.status === 'in_progress') {
          list.push({
            id: `cust-prog-${o.id}`,
            title: `Thợ đang sửa đơn #${o.orderNumber}`,
            desc: `${o.technicianName || 'Kỹ thuật viên'} đang thực hiện tại ${o.customerAddress}.`,
            to: `/my-orders?order=${o.id}`,
            tone: 'blue',
          });
        } else if (o.status === 'accepted') {
          list.push({
            id: `cust-acc-${o.id}`,
            title: `Thợ đã nhận đơn #${o.orderNumber}`,
            desc: `${o.technicianName || 'Kỹ thuật viên'} đang di chuyển · ${o.scheduledTime}.`,
            to: `/my-orders?order=${o.id}`,
            tone: 'teal',
          });
        }
      });
    } else if (role === 'technician') {
      const myTech =
        technicians.find(
          (t) =>
            currentUser?.id &&
            (t.id === currentUser.id || t.userId === currentUser.id)
        ) ||
        (currentUser?.username === 'vantuan_tech'
          ? technicians.find((t) => t.id === 'tech-1')
          : null);

      const pendingCount = orders.filter(
        (o) =>
          o.status === 'pending' &&
          !(o.declinedByTechIds || []).includes(myTech?.id)
      ).length;
      if (pendingCount > 0) {
        list.push({
          id: `tech-pending-${pendingCount}`,
          title: `${pendingCount} yêu cầu sửa chữa mới quanh Đà Nẵng`,
          desc: 'Kiểm tra chi tiết và chấp nhận đơn phù hợp khung giờ của bạn.',
          to: '/worker/dashboard',
          tone: 'amber',
        });
      }

      orders
        .filter(
          (o) =>
            myTech &&
            (o.technicianId === myTech.id || o.technicianId === myTech.userId) &&
            o.status === 'accepted' &&
            o.urgency === 'scheduled'
        )
        .forEach((o) => {
          list.push({
            id: `tech-sched-${o.id}`,
            title: `Lịch hẹn sắp tới #${o.orderNumber}`,
            desc: `${o.scheduledTime} · ${o.serviceTitle}`,
            to: '/worker/dashboard',
            tone: 'teal',
          });
        });

      if (myTech?.approvalStatus === 'rejected') {
        list.push({
          id: `tech-rej-${myTech.id}`,
          title: 'Hồ sơ chuyên môn cần bổ sung',
          desc: myTech.rejectionReason || 'Vui lòng cập nhật lại giấy tờ pháp lý.',
          to: '/worker/profile',
          tone: 'rose',
        });
      }
    } else if (role === 'admin') {
      const pendingTechs = technicians.filter(
        (t) => t.approvalStatus === 'pending'
      ).length;
      const openDisputes = disputes.filter((d) => d.status !== 'resolved').length;
      if (pendingTechs > 0) {
        list.push({
          id: `adm-tech-${pendingTechs}`,
          title: `${pendingTechs} hồ sơ thợ chờ thẩm định`,
          desc: 'Đối chiếu CCCD, Lý lịch tư pháp & Thẻ An toàn điện Nhóm 3.',
          to: '/admin/approvals',
          tone: 'amber',
        });
      }
      if (openDisputes > 0) {
        list.push({
          id: `adm-disp-${openDisputes}`,
          title: `${openDisputes} khiếu nại / bảo hành cần xử lý`,
          desc: 'Xem chi tiết đối soát giữa khách hàng và kỹ thuật viên.',
          to: '/admin/disputes',
          tone: 'rose',
        });
      }
    }

    return list.slice(0, 8);
  }, [isAuthenticated, role, orders, technicians, disputes, currentUser, unreadChatItems]);

  const unreadCount = notifications.filter(
    (n) => !readNotifIds.includes(n.id)
  ).length;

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
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-medium">
              <PhoneCall className="w-3.5 h-3.5 text-teal-600" />
              <span>Đà Nẵng 24/7</span>
            </span>

            <ThemeLangControls />

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                {/* Nút Chuông Thông báo ngay cạnh Avatar */}
                <div ref={notifContainerRef} className="relative">
                  <button
                    type="button"
                    aria-label="Thông báo hệ thống"
                    onClick={() => {
                      setIsNotifOpen((prev) => !prev);
                      setIsUserDropdownOpen(false);
                    }}
                    className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {isNotifOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            Thông báo mới
                          </span>
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-mono text-[10px] font-bold">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setReadNotifIds(notifications.map((n) => n.id));
                              (unreadChatItems || []).forEach((c) => markChatAsRead(c.orderId));
                            }}
                            className="text-[11px] font-semibold text-blue-600 hover:underline"
                          >
                            Đánh dấu đã đọc
                          </button>
                        )}
                      </div>

                      {notifications.length === 0 ? (
                        <div className="py-8 px-4 text-center text-xs text-slate-400">
                          Hiện chưa có thông báo mới nào.
                        </div>
                      ) : (
                        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                          {notifications.map((item) => {
                            const isRead = readNotifIds.includes(item.id);
                            return (
                              <Link
                                key={item.id}
                                to={item.to}
                                onClick={() => {
                                  if (!isRead) {
                                    setReadNotifIds((prev) => [...prev, item.id]);
                                  }
                                  if (item.isChat && item.chatOrderId) {
                                    markChatAsRead(item.chatOrderId);
                                  }
                                  setIsNotifOpen(false);
                                }}
                                className={`block px-4 py-3 hover:bg-slate-50 transition-colors ${
                                  !isRead ? 'bg-blue-50/30' : ''
                                }`}
                              >
                                <div className="flex items-start gap-2.5">
                                  <span
                                    className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                                      isRead
                                        ? 'bg-slate-300'
                                        : item.tone === 'emerald'
                                        ? 'bg-emerald-500'
                                        : item.tone === 'amber'
                                        ? 'bg-amber-500'
                                        : item.tone === 'rose'
                                        ? 'bg-rose-500'
                                        : 'bg-blue-600'
                                    }`}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-slate-900 leading-snug">
                                      {item.title}
                                    </p>
                                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                                      {item.desc}
                                    </p>
                                  </div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Avatar Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserDropdownOpen(!isUserDropdownOpen);
                      setIsNotifOpen(false);
                    }}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
                  >
                  <img
                    src={resolveAvatarSrc(currentUser?.avatar)}
                    alt={currentUser?.fullName}
                    className="w-8 h-8 rounded-lg object-cover border border-slate-200 bg-slate-50"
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
                      <span>Tài khoản cá nhân &amp; Đổi mật khẩu</span>
                    </Link>

                    {role === 'technician' && (
                      <Link
                        to="/worker/profile"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-teal-700 hover:bg-teal-50/70 transition-colors"
                      >
                        <UserCheck className="w-4 h-4 text-teal-600" />
                        <span>Hồ sơ chuyên môn &amp; Chứng chỉ</span>
                      </Link>
                    )}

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
