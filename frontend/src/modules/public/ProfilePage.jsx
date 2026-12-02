import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { ApprovalStatusBadge } from '../../components/common/StatusBadge';
import { AddressAutocompleteInput } from '../../components/common/AddressAutocompleteInput';
import { CompactMapPicker } from '../../components/common/CompactMapPicker';
import { resolveDaNangCoords } from '../../services/mockApi';
import { evaluateWorkerCompliance } from '../../utils/credentialUtils';
import {
  User,
  Mail,
  Phone,
  MapPin,
  KeyRound,
  CheckCircle2,
  Shield,
  Camera,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Navigation,
  Wrench,
  ClipboardList,
  Heart,
  Star,
  UserCheck,
  LayoutDashboard,
  ArrowRight,
  Save
} from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
];

const resizeAvatarFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 240;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

export const ProfilePage = () => {
  const { currentUser, updateProfile, changePassword, role } = useAuth();
  const {
    orders,
    technicians,
    favoriteTechIds,
    disputes,
    upsertWorkerProfile
  } = useApp();

  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('general'); // general | security
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [infoSaved, setInfoSaved] = useState(false);
  const [infoError, setInfoError] = useState('');

  const [isSavingPass, setIsSavingPass] = useState(false);
  const [passSaved, setPassSaved] = useState(false);
  const [passError, setPassError] = useState('');

  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address:
      currentUser?.address ||
      (role === 'admin'
        ? 'Trung tâm Điều phối RADIX — Quận Hải Châu, TP. Đà Nẵng'
        : 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng'),
    avatar: currentUser?.avatar || ''
  });

  const [passData, setPassData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPass, setShowPass] = useState({
    old: false,
    next: false,
    confirm: false
  });

  // Tự động đồng bộ lại form khi đổi vai trò trên thanh Demo hoặc khi tải xong JWT Profile từ Backend
  useEffect(() => {
    if (!currentUser) return;
    setFormData({
      fullName: currentUser.fullName || '',
      email: currentUser.email || '',
      phone: currentUser.phone || '',
      address:
        currentUser.address ||
        (role === 'admin'
          ? 'Trung tâm Điều phối RADIX — Quận Hải Châu, TP. Đà Nẵng'
          : 'Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng'),
      avatar: currentUser.avatar || ''
    });
    setInfoError('');
    setInfoSaved(false);
  }, [currentUser?.id, currentUser?.role, currentUser?.fullName, currentUser?.email]);

  // Thống kê thực tế theo đúng vai trò đang đăng nhập
  const myCustomerOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          String(o.customerId) === String(currentUser?.id) ||
          o.customerName === currentUser?.fullName
      ),
    [orders, currentUser]
  );

  const activeWarrantyCount = useMemo(
    () => myCustomerOrders.filter((o) => o.status === 'finished').length,
    [myCustomerOrders]
  );

  const myTechProfile = useMemo(() => {
    if (role !== 'technician') return null;
    const exact = technicians.find(
      (t) =>
        currentUser?.id && (t.id === currentUser.id || t.userId === currentUser.id)
    );
    if (exact) return exact;
    if (
      currentUser?.username === 'vantuan_tech' ||
      currentUser?.id === 'usr-worker-1'
    ) {
      return technicians.find((t) => t.id === 'tech-1') || technicians[0];
    }
    return null;
  }, [role, technicians, currentUser]);

  const workerCompliance = useMemo(() => {
    if (!myTechProfile) return null;
    return evaluateWorkerCompliance(
      myTechProfile.certificates,
      myTechProfile.categoryCodes
    );
  }, [myTechProfile]);

  const pendingApprovalsCount = useMemo(
    () => technicians.filter((t) => t.approvalStatus === 'pending').length,
    [technicians]
  );

  const openDisputesCount = useMemo(
    () => disputes.filter((d) => d.status !== 'resolved').length,
    [disputes]
  );

  // Đánh giá độ mạnh mật khẩu mới (0 -> 4)
  const passwordStrength = useMemo(() => {
    const p = passData.newPassword;
    if (!p) return { score: 0, label: '', color: 'bg-slate-200' };
    if (p.length < 8) {
      return { score: 1, label: 'Chưa đủ 8 ký tự bắt buộc', color: 'bg-rose-500' };
    }
    let s = 2;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s += 1;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s += 1;
    if (s === 2) return { score: 2, label: 'Độ mạnh: Trung bình', color: 'bg-amber-500' };
    if (s === 3) return { score: 3, label: 'Độ mạnh: Tốt', color: 'bg-teal-600' };
    return { score: 4, label: 'Độ mạnh: Rất an toàn', color: 'bg-emerald-600' };
  }, [passData.newPassword]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setInfoError('Vui lòng chọn ảnh có dung lượng nhỏ hơn 8 MB.');
      return;
    }
    try {
      const resizedDataUrl = await resizeAvatarFile(file);
      setFormData((prev) => ({ ...prev, avatar: resizedDataUrl }));
      setInfoError('');
    } catch (err) {
      setInfoError(err.message || 'Không thể xử lý tệp ảnh đã chọn.');
    }
  };

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    setInfoError('');
    setInfoSaved(false);

    const cleanName = formData.fullName.trim();
    const cleanPhone = formData.phone.replace(/\s+/g, '');

    if (cleanName.length < 2) {
      setInfoError('Vui lòng nhập họ và tên hợp lệ (tối thiểu 2 ký tự).');
      return;
    }

    if (!/^0\d{8,10}$/.test(cleanPhone)) {
      setInfoError(
        'Số điện thoại chưa đúng định dạng Việt Nam (bắt đầu bằng số 0, từ 9–11 chữ số).'
      );
      return;
    }

    const coords =
      formData.lat && formData.lng
        ? { lat: formData.lat, lng: formData.lng }
        : resolveDaNangCoords(formData.address);
    setIsSavingInfo(true);
    const res = await updateProfile({
      ...formData,
      fullName: cleanName,
      latitude: coords.lat,
      longitude: coords.lng
    });
    setIsSavingInfo(false);

    if (res && res.success === false) {
      setInfoError(res.error || 'Không thể lưu hồ sơ, vui lòng kiểm tra lại.');
      return;
    }

    // Nếu là Kỹ thuật viên -> Đồng bộ luôn Họ tên, SĐT, Địa chỉ & Ảnh đại diện sang hồ sơ Thợ
    if (role === 'technician' && myTechProfile) {
      upsertWorkerProfile?.({
        ...myTechProfile,
        id: myTechProfile.id,
        userId: currentUser?.id || myTechProfile.userId,
        fullName: cleanName,
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        avatar: formData.avatar || myTechProfile.avatar
      });
    }

    setInfoSaved(true);
    setTimeout(() => setInfoSaved(false), 3500);
  };

  const handlePassSubmit = async (e) => {
    e.preventDefault();
    setPassError('');
    setPassSaved(false);

    if (passData.newPassword.length < 8) {
      setPassError('Mật khẩu mới phải có độ dài tối thiểu từ 8 ký tự trở lên.');
      return;
    }

    if (passData.newPassword === passData.oldPassword) {
      setPassError('Mật khẩu mới cần khác với mật khẩu đang sử dụng.');
      return;
    }

    if (passData.newPassword !== passData.confirmPassword) {
      setPassError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    setIsSavingPass(true);
    const res = await changePassword(passData.oldPassword, passData.newPassword);
    setIsSavingPass(false);

    if (!res.success) {
      setPassError(res.error || 'Không thể đổi mật khẩu, vui lòng thử lại.');
      return;
    }

    setPassSaved(true);
    setPassData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setTimeout(() => setPassSaved(false), 4000);
  };

  const initials = (formData.fullName || currentUser?.username || 'RD')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const addressLabel =
    role === 'customer'
      ? 'Địa chỉ mặc định nhận thợ sửa chữa tại TP. Đà Nẵng'
      : role === 'technician'
      ? 'Địa chỉ trạm xuất phát của kỹ thuật viên tại TP. Đà Nẵng'
      : 'Đơn vị công tác / Trạm điều phối quản trị';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header theo đúng ngữ cảnh vai trò */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Hồ sơ Tài khoản &amp; Bảo mật
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {role === 'customer' &&
              'Quản lý thông tin liên hệ, địa chỉ đặt thợ nhanh tại Đà Nẵng và mật khẩu đăng nhập.'}
            {role === 'technician' &&
              'Quản lý thông tin tài khoản đăng nhập của đối tác kỹ thuật viên và liên kết hồ sơ hành nghề.'}
            {role === 'admin' &&
              'Quản lý thông tin tài khoản điều phối viên hệ thống RADIX Đà Nẵng và bảo mật đăng nhập.'}
          </p>
        </div>

        {role === 'technician' && (
          <Link
            to="/worker/profile"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors self-start sm:self-auto"
          >
            <UserCheck className="w-4 h-4" />
            <span>Hồ sơ Chuyên môn &amp; Chứng chỉ</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {role === 'admin' && (
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors self-start sm:self-auto"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Về Trung tâm Quản trị</span>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* CỘT TRÁI (4/12): Thẻ Định danh + Ảnh đại diện + Thống kê thực tế theo Vai trò */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
            {/* Avatar + Nút Tải ảnh từ thiết bị */}
            <div className="flex flex-col items-center text-center">
              <div className="relative group">
                {formData.avatar ? (
                  <img
                    src={formData.avatar}
                    alt={formData.fullName}
                    className="w-24 h-24 rounded-2xl object-cover border-2 border-slate-200 shadow-xs bg-slate-100"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-blue-600 text-white font-extrabold text-2xl flex items-center justify-center border-2 border-blue-200 shadow-xs">
                    {initials}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Tải ảnh đại diện từ máy tính"
                  className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white shadow-md transition-colors border-2 border-white"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>

              <h2 className="text-lg font-bold text-slate-900 mt-4">
                {formData.fullName || 'Người dùng RADIX'}
              </h2>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                @{currentUser?.username || 'radix_user'}
              </p>

              {/* Nhãn vai trò */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border ${
                    role === 'customer'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : role === 'technician'
                      ? 'bg-teal-50 text-teal-800 border-teal-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {role === 'technician' ? (
                    <Wrench className="w-3.5 h-3.5" />
                  ) : (
                    <Shield className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {role === 'customer'
                      ? 'Khách hàng Đà Nẵng'
                      : role === 'technician'
                      ? 'Đối tác Kỹ thuật viên'
                      : 'Quản trị viên Hệ thống'}
                  </span>
                </span>

                {role === 'technician' && myTechProfile && (
                  <ApprovalStatusBadge status={myTechProfile.approvalStatus} />
                )}
              </div>
            </div>

            {/* Chọn nhanh ảnh mẫu hoặc tải ảnh riêng */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-semibold">Ảnh đại diện nhanh:</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-blue-600 hover:underline font-semibold"
                >
                  Tải ảnh từ máy
                </button>
              </div>
              <div className="flex items-center justify-center gap-2.5">
                {AVATAR_PRESETS.map((presetUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, avatar: presetUrl }))
                    }
                    className={`rounded-xl p-0.5 border-2 transition-all ${
                      formData.avatar === presetUrl
                        ? 'border-blue-600 scale-105'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={presetUrl}
                      alt={`Ảnh mẫu ${idx + 1}`}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  </button>
                ))}
                {formData.avatar && (
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, avatar: '' }))}
                    title="Dùng chữ viết tắt mặc định"
                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold transition-colors"
                  >
                    {initials}
                  </button>
                )}
              </div>
            </div>

            {/* Thông tin liên hệ tóm tắt */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="truncate">{formData.email || 'Chưa cập nhật email'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="font-mono font-medium text-slate-800">
                  {formData.phone || 'Chưa cập nhật SĐT'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">
                  {formData.address || 'Chưa cập nhật địa chỉ'}
                </span>
              </div>
            </div>
          </div>

          {/* THẺ NGHIỆP VỤ RIÊNG THEO TỪNG VAI TRÒ */}
          {role === 'customer' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tổng quan sử dụng dịch vụ
              </h3>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="font-mono text-lg font-extrabold text-slate-900">
                    {myCustomerOrders.length}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Đơn đã đặt</p>
                </div>
                <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-100">
                  <p className="font-mono text-lg font-extrabold text-teal-700">
                    {activeWarrantyCount}
                  </p>
                  <p className="text-[11px] text-teal-800 mt-0.5">Bảo hành 30N</p>
                </div>
                <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-100">
                  <p className="font-mono text-lg font-extrabold text-rose-600">
                    {favoriteTechIds.length}
                  </p>
                  <p className="text-[11px] text-rose-700 mt-0.5">Thợ đã lưu</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/my-orders"
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>Đơn của tôi</span>
                </Link>
                <Link
                  to="/favorites"
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Thợ yêu thích</span>
                </Link>
              </div>
            </div>
          )}

          {role === 'technician' && (
            <div className="bg-teal-50/60 rounded-2xl border border-teal-200 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-teal-900">
                  Hồ sơ Hành nghề Kỹ thuật viên
                </h3>
                {myTechProfile && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md font-mono">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {myTechProfile.rating}
                  </span>
                )}
              </div>

              <p className="text-xs text-teal-900/80 leading-relaxed">
                Chuyên môn: <strong>{myTechProfile?.specialty || 'Chưa cập nhật'}</strong> · Đã hoàn thành{' '}
                <strong className="font-mono">{myTechProfile?.completedJobs ?? 0}</strong> ca sửa chữa.
              </p>

              {workerCompliance && !workerCompliance.isFullyCompliant && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  Hồ sơ pháp lý đang thiếu:{' '}
                  <strong>{workerCompliance.missingRequirements.join('; ')}</strong>.
                </div>
              )}

              <Link
                to="/worker/profile"
                className="w-full py-2.5 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-2xs"
              >
                <UserCheck className="w-4 h-4" />
                <span>Cập nhật Chuyên môn, Khu vực &amp; Chứng chỉ</span>
              </Link>
            </div>
          )}

          {role === 'admin' && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Trạng thái Trạm Điều phối Đà Nẵng
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/admin/approvals"
                  className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  <p className="font-mono text-lg font-extrabold text-amber-400">
                    {pendingApprovalsCount}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Hồ sơ thợ chờ duyệt
                  </p>
                </Link>
                <Link
                  to="/admin/disputes"
                  className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  <p className="font-mono text-lg font-extrabold text-rose-400">
                    {openDisputesCount}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Khiếu nại đang mở
                  </p>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* CỘT PHẢI (8/12): Tabs Thông tin định danh & Bảo mật mật khẩu */}
        <div className="lg:col-span-8 space-y-5">
          {/* Thanh chuyển Tab */}
          <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs inline-flex gap-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                activeTab === 'general'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Thông tin định danh &amp; Địa chỉ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                activeTab === 'security'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Bảo mật &amp; Đổi mật khẩu</span>
            </button>
          </div>

          {activeTab === 'general' ? (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Thông tin liên hệ &amp; Định danh tài khoản
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Họ tên và số điện thoại được dùng để xác nhận trực tiếp trên phiếu đặt lịch và phiếu bảo hành điện tử 30 ngày.
                </p>
              </div>

              {infoError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{infoError}</span>
                </div>
              )}

              {infoSaved && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Đã lưu cập nhật hồ sơ cá nhân thành công!</span>
                </div>
              )}

              <form onSubmit={handleInfoSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Họ và tên đầy đủ *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, fullName: e.target.value }))
                      }
                      placeholder="Ví dụ: Phan Quốc Huy"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tên đăng nhập (Cố định)
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        readOnly
                        disabled
                        value={currentUser?.username || 'radix_user'}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-sm font-mono text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Địa chỉ Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, email: e.target.value }))
                        }
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Số điện thoại liên hệ *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        placeholder="0905 123 456"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Địa chỉ thông minh theo vai trò + Autocomplete + Bản đồ chọn ghim */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    {addressLabel}
                  </label>

                  {role !== 'admin' ? (
                    <>
                      <AddressAutocompleteInput
                        required
                        value={formData.address}
                        onChange={(val) =>
                          setFormData((prev) => ({ ...prev, address: val }))
                        }
                        onSelectPlace={(place) =>
                          setFormData((prev) => ({
                            ...prev,
                            address: place.fullAddress,
                            lat: place.lat,
                            lng: place.lng,
                          }))
                        }
                        placeholder="Gõ số nhà, tên đường tại TP. Đà Nẵng..."
                      />

                      {(() => {
                        const previewCoords =
                          formData.lat && formData.lng
                            ? { lat: formData.lat, lng: formData.lng }
                            : resolveDaNangCoords(formData.address);
                        return (
                          <CompactMapPicker
                            lat={previewCoords.lat}
                            lng={previewCoords.lng}
                            heightClass="h-48"
                            onPickLocation={({ fullAddress, lat, lng }) =>
                              setFormData((prev) => ({
                                ...prev,
                                address: fullAddress,
                                lat,
                                lng,
                              }))
                            }
                          />
                        );
                      })()}
                    </>
                  ) : (
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, address: e.target.value }))
                        }
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none transition-colors"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={isSavingInfo}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-xs transition-colors shadow-xs flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSavingInfo ? 'Đang lưu...' : 'Lưu thông tin cá nhân'}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Đổi mật khẩu đăng nhập
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mật khẩu được băm bảo mật một chiều trên máy chủ. Yêu cầu độ dài tối thiểu từ 8 ký tự trở lên.
                </p>
              </div>

              {passError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{passError}</span>
                </div>
              )}

              {passSaved && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Đã cập nhật mật khẩu mới thành công!</span>
                </div>
              )}

              <form onSubmit={handlePassSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mật khẩu hiện tại *
                  </label>
                  <div className="relative">
                    <input
                      type={showPass.old ? 'text' : 'password'}
                      required
                      value={passData.oldPassword}
                      onChange={(e) =>
                        setPassData((prev) => ({
                          ...prev,
                          oldPassword: e.target.value
                        }))
                      }
                      placeholder="Nhập mật khẩu đang sử dụng"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPass((prev) => ({ ...prev, old: !prev.old }))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPass.old ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mật khẩu mới *
                    </label>
                    <div className="relative">
                      <input
                        type={showPass.next ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={passData.newPassword}
                        onChange={(e) =>
                          setPassData((prev) => ({
                            ...prev,
                            newPassword: e.target.value
                          }))
                        }
                        placeholder="Tối thiểu 8 ký tự"
                        className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPass((prev) => ({ ...prev, next: !prev.next }))
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPass.next ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Xác nhận mật khẩu mới *
                    </label>
                    <div className="relative">
                      <input
                        type={showPass.confirm ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={passData.confirmPassword}
                        onChange={(e) =>
                          setPassData((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value
                          }))
                        }
                        placeholder="Nhập lại mật khẩu mới"
                        className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:border-blue-600 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPass((prev) => ({
                            ...prev,
                            confirm: !prev.confirm
                          }))
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPass.confirm ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Thanh đo độ mạnh mật khẩu trực quan */}
                {passData.newPassword && (
                  <div className="space-y-1.5 pt-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1.5 rounded-full transition-colors ${
                            passwordStrength.score >= lvl
                              ? passwordStrength.color
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] font-medium text-slate-600">
                      {passwordStrength.label}
                    </p>
                  </div>
                )}

                <div className="flex justify-end pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={isSavingPass}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold text-xs transition-colors shadow-xs flex items-center gap-2"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>
                      {isSavingPass ? 'Đang cập nhật...' : 'Cập nhật mật khẩu mới'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
