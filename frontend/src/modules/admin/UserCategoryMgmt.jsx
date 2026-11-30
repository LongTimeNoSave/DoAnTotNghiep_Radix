import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/common/Modal';
import {
  Users,
  Layers,
  Lock,
  Unlock,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  Tag,
  Shield,
  Wrench,
  User as UserIcon
} from 'lucide-react';

export const UserCategoryMgmt = () => {
  const {
    usersList,
    categories,
    toggleUserStatus,
    addCategory,
    updateCategory,
    deleteCategory
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    searchParams.get('tab') === 'users' ? 'users' : 'categories'
  ); // 'users' | 'categories'

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'users' || t === 'categories') {
      setActiveTab(t);
    }
  }, [searchParams]);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [catFormData, setCatFormData] = useState({
    name: '',
    code: '',
    icon: 'Wrench',
    shortDesc: '',
    minPrice: 150000,
    maxPrice: 500000,
    unit: 'lần sửa',
    popularServicesText: ''
  });

  const [notification, setNotification] = useState('');

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3500);
  };

  // Filter users
  const filteredUsers = usersList.filter(u => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchQuery =
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.includes(userSearch);
    return matchRole && matchQuery;
  });

  // Handle open add category modal
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatFormData({
      name: '',
      code: '',
      icon: 'Wrench',
      shortDesc: '',
      minPrice: 150000,
      maxPrice: 500000,
      unit: 'lần sửa',
      popularServicesText: 'Kiểm tra tổng quát tại nhà\nThay thế linh kiện chính hãng\nBảo hành 30 ngày'
    });
    setIsCategoryModalOpen(true);
  };

  // Handle open edit category modal
  const handleOpenEditCategory = (cat) => {
    setEditingCategory(cat);
    setCatFormData({
      name: cat.name,
      code: cat.code,
      icon: cat.icon || 'Wrench',
      shortDesc: cat.shortDesc,
      minPrice: cat.minPrice,
      maxPrice: cat.maxPrice,
      unit: cat.unit,
      popularServicesText: cat.popularServices ? cat.popularServices.join('\n') : ''
    });
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    const servicesArray = catFormData.popularServicesText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const categoryPayload = {
      name: catFormData.name,
      code: catFormData.code || catFormData.name.toLowerCase().replace(/\s+/g, '-'),
      icon: catFormData.icon,
      shortDesc: catFormData.shortDesc,
      minPrice: Number(catFormData.minPrice),
      maxPrice: Number(catFormData.maxPrice),
      unit: catFormData.unit,
      popularServices: servicesArray
    };

    if (editingCategory) {
      updateCategory(editingCategory.id, categoryPayload);
      showToast(`Đã cập nhật danh mục: ${catFormData.name}`);
    } else {
      addCategory(categoryPayload);
      showToast(`Đã thêm mới danh mục: ${catFormData.name}`);
    }

    setIsCategoryModalOpen(false);
  };

  const handleDeleteCategory = (cat) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa danh mục "${cat.name}"?`)) {
      deleteCategory(cat.id);
      showToast(`Đã xóa danh mục ${cat.name}`);
    }
  };

  const handleToggleUser = (user) => {
    toggleUserStatus(user.id);
    const newStatus = user.status === 'active' ? 'bị khóa' : 'đã mở khóa';
    showToast(`Tài khoản ${user.fullName} (${user.email}) hiện ${newStatus}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Quản trị Người dùng & Danh mục Dịch vụ
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý tài khoản (Khách hàng & Thợ) và cấu hình bảng giá niêm yết theo danh mục
          </p>
        </div>

        {/* Tab switcher buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setActiveTab('categories');
              setSearchParams({ tab: 'categories' });
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'categories'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4 text-blue-600" />
            <span>Danh mục Dịch vụ ({categories.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('users');
              setSearchParams({ tab: 'users' });
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'users'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-blue-600" />
            <span>Tài khoản Người dùng ({usersList.length})</span>
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* ================= TAB 1: CATEGORIES CRUD ================= */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Bảng giá niêm yết theo nhóm dịch vụ</h2>
              <p className="text-xs text-slate-500">
                Khoảng giá tham khảo sẽ được tự động hiển thị cho khách hàng khi đăng yêu cầu sửa chữa
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAddCategory}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm danh mục mới</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-slate-300 transition-all space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <Tag className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditCategory(cat)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Xóa danh mục"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <h3 className="font-bold text-slate-900 text-base">{cat.name}</h3>
                    <span className="text-[11px] font-mono font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      code: {cat.code}
                    </span>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2">{cat.shortDesc}</p>
                  </div>

                  {/* Giá tham khảo */}
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium block">Khoảng giá tham khảo niêm yết:</span>
                    <span className="text-sm font-extrabold text-blue-600">
                      {cat.minPrice.toLocaleString('vi-VN')} đ - {cat.maxPrice.toLocaleString('vi-VN')} đ
                    </span>
                    <span className="text-xs text-slate-400 ml-1">/ {cat.unit}</span>
                  </div>

                  {/* Dịch vụ phổ biến */}
                  {cat.popularServices && cat.popularServices.length > 0 && (
                    <div className="mt-3">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Dịch vụ phổ biến:
                      </span>
                      <ul className="text-xs text-slate-600 space-y-1">
                        {cat.popularServices.slice(0, 3).map((svc, i) => (
                          <li key={i} className="line-clamp-1 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                            <span>{svc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 2: USERS MANAGEMENT ================= */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm user theo tên, email, SĐT..."
                value={userSearch}
                onChange={e => setUserSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              {[
                { id: 'all', label: 'Tất cả vai trò' },
                { id: 'customer', label: 'Khách hàng' },
                { id: 'technician', label: 'Thợ sửa chữa' },
                { id: 'admin', label: 'Admin' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    roleFilter === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Người dùng</th>
                  <th className="py-3 px-4">Vai trò</th>
                  <th className="py-3 px-4">Số điện thoại</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                          alt={u.fullName}
                          className="w-9 h-9 rounded-xl object-cover border border-slate-200"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{u.fullName}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.role === 'customer' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                          <UserIcon className="w-3 h-3" />
                          Khách hàng
                        </span>
                      )}
                      {u.role === 'technician' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                          <Wrench className="w-3 h-3" />
                          Thợ sửa chữa
                        </span>
                      )}
                      {u.role === 'admin' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                          <Shield className="w-3 h-3" />
                          Quản trị viên
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                      {u.phone}
                    </td>
                    <td className="py-3.5 px-4">
                      {u.status === 'locked' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                          <Lock className="w-3 h-3" />
                          Đang bị khóa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Unlock className="w-3 h-3" />
                          Hoạt động
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleUser(u)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 ml-auto ${
                          u.status === 'locked'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                        }`}
                      >
                        {u.status === 'locked' ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Mở khóa</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Khóa tài khoản</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Thêm / Chỉnh sửa danh mục */}
      {isCategoryModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsCategoryModalOpen(false)}
          title={editingCategory ? `Chỉnh sửa: ${editingCategory.name}` : 'Thêm mới danh mục dịch vụ'}
        >
          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tên danh mục dịch vụ</label>
              <input
                type="text"
                required
                value={catFormData.name}
                onChange={e => setCatFormData({ ...catFormData, name: e.target.value })}
                placeholder="VD: Sửa camera an ninh & Chuông hình"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mã code hệ thống</label>
                <input
                  type="text"
                  required
                  value={catFormData.code}
                  onChange={e => setCatFormData({ ...catFormData, code: e.target.value })}
                  placeholder="camera"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Đơn vị tính</label>
                <input
                  type="text"
                  required
                  value={catFormData.unit}
                  onChange={e => setCatFormData({ ...catFormData, unit: e.target.value })}
                  placeholder="lần sửa, máy, thiết bị..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Giá tham khảo tối thiểu (VNĐ)</label>
                <input
                  type="number"
                  min="50000"
                  step="10000"
                  required
                  value={catFormData.minPrice}
                  onChange={e => setCatFormData({ ...catFormData, minPrice: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Giá tham khảo tối đa (VNĐ)</label>
                <input
                  type="number"
                  min="100000"
                  step="10000"
                  required
                  value={catFormData.maxPrice}
                  onChange={e => setCatFormData({ ...catFormData, maxPrice: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mô tả ngắn gọn</label>
              <textarea
                rows={2}
                required
                value={catFormData.shortDesc}
                onChange={e => setCatFormData({ ...catFormData, shortDesc: e.target.value })}
                placeholder="VD: Cài đặt camera quan sát, sửa mất tín hiệu hình ảnh..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Các dịch vụ con phổ biến (mỗi dòng một dịch vụ)
              </label>
              <textarea
                rows={3}
                value={catFormData.popularServicesText}
                onChange={e => setCatFormData({ ...catFormData, popularServicesText: e.target.value })}
                placeholder="Thay thế nguồn adapter camera&#10;Đấu nối lại cáp mạng RJ45&#10;Cài ứng dụng xem camera trên điện thoại"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-sm font-sans"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-sm"
              >
                Lưu danh mục
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
