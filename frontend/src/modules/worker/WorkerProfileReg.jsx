import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ApprovalStatusBadge } from '../../components/common/StatusBadge';
import {
  UserCheck,
  ShieldAlert,
  Award,
  MapPin,
  Briefcase,
  Phone,
  FileText,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2
} from 'lucide-react';

export const WorkerProfileReg = () => {
  const { categories, technicians } = useApp();
  const { currentUser } = useAuth();

  // Tìm thợ tương ứng với user đang đăng nhập (hoặc dùng thợ mẫu đầu tiên tech-1)
  const currentTech = technicians.find(t => t.userId === currentUser?.id || t.id === 'tech-1') || technicians[0];

  const [formData, setFormData] = useState({
    fullName: currentTech?.fullName || 'Nguyễn Văn Tuấn',
    phone: currentTech?.phone || '0988 112 233',
    address: currentTech?.address || '142 Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, TP. Đà Nẵng',
    specialty: currentTech?.specialty || 'Kỹ sư Điện & Điện lạnh gia đình',
    experienceYears: currentTech?.experienceYears || 9,
    categoryCodes: currentTech?.categoryCodes || ['electric', 'hvac'],
    operatingAreas: currentTech?.operatingAreas || ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Cẩm Lệ'],
    certificates: currentTech?.certificates || ['Chứng chỉ Thợ Giỏi TP. Đà Nẵng 2023', 'Chứng chỉ an toàn điện bậc 4/5'],
    bio: 'Kỹ sư chuyên ngành Điện - Điện tử với hơn 9 năm kinh nghiệm thực chiến tại các tòa nhà và hộ gia đình khu vực trung tâm TP. Đà Nẵng. Cam kết sửa đúng bệnh, đúng giá niêm yết.'
  });

  const [newCert, setNewCert] = useState('');
  const [newArea, setNewArea] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const availableAreas = [
    'Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Ngũ Hành Sơn', 'Liên Chiểu', 'Cẩm Lệ', 'Hòa Vang'
  ];

  const handleToggleCategory = (code) => {
    setFormData(prev => {
      const exists = prev.categoryCodes.includes(code);
      return {
        ...prev,
        categoryCodes: exists
          ? prev.categoryCodes.filter(c => c !== code)
          : [...prev.categoryCodes, code]
      };
    });
  };

  const handleToggleArea = (area) => {
    setFormData(prev => {
      const exists = prev.operatingAreas.includes(area);
      return {
        ...prev,
        operatingAreas: exists
          ? prev.operatingAreas.filter(a => a !== area)
          : [...prev.operatingAreas, area]
      };
    });
  };

  const handleAddCert = (e) => {
    e.preventDefault();
    if (!newCert.trim()) return;
    setFormData(prev => ({
      ...prev,
      certificates: [...prev.certificates, newCert.trim()]
    }));
    setNewCert('');
  };

  const handleRemoveCert = (index) => {
    setFormData(prev => ({
      ...prev,
      certificates: prev.certificates.filter((_, idx) => idx !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Status Alert */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 flex-shrink-0">
              <UserCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Hồ sơ chuyên môn Kỹ thuật viên</h1>
                <ApprovalStatusBadge status={currentTech?.approvalStatus || 'approved'} />
              </div>
              <p className="text-sm text-zinc-500 mt-1">
                Khai báo năng lực, nhóm ngành sửa chữa, khu vực phục vụ và chứng chỉ bằng cấp
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs text-zinc-400">Mã thợ:</span>
            <span className="font-mono text-xs font-semibold px-2 py-1 bg-zinc-100 text-zinc-700 rounded-lg">
              {currentTech?.id || 'tech-1'}
            </span>
          </div>
        </div>

        {/* Thông báo tình trạng duyệt hồ sơ */}
        {currentTech?.approvalStatus === 'pending' && (
          <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-800">Hồ sơ đang chờ Quản trị viên RADIX xét duyệt</p>
              <p className="text-amber-700 mt-0.5">
                Bạn vẫn có thể cập nhật thông tin và bổ sung chứng chỉ bên dưới. Ban quản trị sẽ đối chiếu lý lịch và cấp phép nhận việc trong vòng 24h làm việc.
              </p>
            </div>
          </div>
        )}

        {currentTech?.approvalStatus === 'rejected' && (
          <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-red-800">Hồ sơ đã bị từ chối duyệt</p>
              <p className="text-red-700 mt-0.5">
                <span className="font-semibold">Lý do từ chối:</span> {currentTech.rejectionReason || 'Vui lòng bổ sung đầy đủ bằng cấp chứng chỉ hành nghề và căn cước công dân.'}
              </p>
              <p className="text-xs text-red-600 mt-2">Vui lòng cập nhật lại hồ sơ theo yêu cầu và ấn Lưu hồ sơ để gửi xét duyệt lại.</p>
            </div>
          </div>
        )}

        {currentTech?.approvalStatus === 'approved' && (
          <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-emerald-800">Hồ sơ đã được phê duyệt chính thức</p>
              <p className="text-emerald-700 mt-0.5">
                Tài khoản kỹ thuật viên của bạn đang hoạt động bình thường trên hệ thống đề xuất đơn hàng tự động.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Form chi tiết */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Thông tin cơ bản */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600" />
            <span>Thông tin nghề nghiệp & Liên hệ</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">Họ và tên kỹ thuật viên</label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">Số điện thoại liên hệ</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">Tiêu đề chuyên môn / Định danh</label>
              <input
                type="text"
                required
                value={formData.specialty}
                onChange={e => setFormData({ ...formData, specialty: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
                placeholder="VD: Kỹ sư Điện dân dụng & Điện lạnh Inverter"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">Số năm kinh nghiệm làm việc</label>
              <input
                type="number"
                min="0"
                max="40"
                required
                value={formData.experienceYears}
                onChange={e => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">Địa chỉ thường trú / Điểm xuất phát</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
                />
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Tọa độ GPS xuất phát sẽ dựa trên địa chỉ này để tính khoảng cách di chuyển khi thuật toán ghép cặp đơn hàng.
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">Giới thiệu ngắn gọn kinh nghiệm & cam kết</label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={e => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
                placeholder="Mô tả kỹ năng thế mạnh, các dòng máy thiết bị hay sửa..."
              />
            </div>
          </div>
        </div>

        {/* Nhóm dịch vụ sửa chữa đảm nhận */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Nhóm dịch vụ đảm nhận (Chuyên môn chính)</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Thuật toán chỉ gửi yêu cầu đơn hàng khi khách hàng chọn đúng các nhóm chuyên môn bạn đã tích chọn bên dưới.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {categories.map((cat) => {
              const checked = formData.categoryCodes.includes(cat.code);
              return (
                <label
                  key={cat.id}
                  onClick={() => handleToggleCategory(cat.code)}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    checked
                      ? 'border-blue-500 bg-blue-50/50 shadow-sm'
                      : 'border-zinc-200 hover:border-zinc-300 bg-zinc-50/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {}}
                    className="mt-0.5 h-4 w-4 rounded text-blue-600 border-zinc-300 focus:ring-blue-500"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-zinc-900">{cat.name}</span>
                    <span className="block text-xs text-zinc-500 line-clamp-1 mt-0.5">{cat.shortDesc}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Khu vực hoạt động */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <span>Khu vực hoạt động & Nhận việc</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Chọn các quận/huyện bạn có thể di chuyển nhanh trong vòng 15-30 phút
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {availableAreas.map((area) => {
              const active = formData.operatingAreas.includes(area);
              return (
                <button
                  type="button"
                  key={area}
                  onClick={() => handleToggleArea(area)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-zinc-100 text-zinc-700 border-zinc-200 hover:bg-zinc-200'
                  }`}
                >
                  {area} {active && '✓'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chứng chỉ & Bằng cấp nghề */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Chứng chỉ hành nghề & Giấy tờ thẩm định</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Kỹ thuật viên có bằng cấp chuyên môn sẽ được thuật toán ưu tiên chấm điểm uy tín cao hơn 15%
            </p>
          </div>

          {/* List of certificates */}
          <div className="space-y-2 pt-2">
            {formData.certificates.map((cert, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <span className="font-medium text-zinc-800">{cert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCert(index)}
                  className="text-zinc-400 hover:text-red-600 p-1 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add certificate form */}
          <div className="flex gap-2 pt-2">
            <input
              type="text"
              value={newCert}
              onChange={e => setNewCert(e.target.value)}
              placeholder="VD: Chứng chỉ Thợ Giỏi, Bằng trung cấp nghề, Lý lịch tư pháp..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-blue-600 text-sm"
            />
            <button
              type="button"
              onClick={handleAddCert}
              className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm chứng chỉ</span>
            </button>
          </div>
        </div>

        {/* Notification & Submit Button */}
        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>Hồ sơ chuyên môn đã được lưu thành công vào cơ sở dữ liệu!</span>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm transition-colors flex items-center gap-2 text-sm"
          >
            <Save className="w-4 h-4" />
            <span>Lưu hồ sơ chuyên môn</span>
          </button>
        </div>
      </form>
    </div>
  );
};
