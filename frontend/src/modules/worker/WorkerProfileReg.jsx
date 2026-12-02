import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ApprovalStatusBadge } from '../../components/common/StatusBadge';
import { AddressAutocompleteInput } from '../../components/common/AddressAutocompleteInput';
import { CompactMapPicker } from '../../components/common/CompactMapPicker';
import { resolveDaNangCoords } from '../../services/mockApi';
import {
  CREDENTIAL_TYPES,
  normalizeCertificatesList,
  getCertExpiryStatus,
  evaluateWorkerCompliance
} from '../../utils/credentialUtils';
import {
  UserCheck,
  ShieldAlert,
  ShieldCheck,
  Award,
  MapPin,
  Briefcase,
  Phone,
  FileText,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Upload,
  Calendar,
  KeyRound
} from 'lucide-react';

export const WorkerProfileReg = () => {
  const { categories, technicians, upsertWorkerProfile } = useApp();
  const { currentUser, updateProfile } = useAuth();

  const currentTech = useMemo(() => {
    const exact = technicians.find(
      (t) =>
        (currentUser?.id && (t.id === currentUser.id || t.userId === currentUser.id)) ||
        (currentUser?.phone && t.phone === currentUser.phone && currentUser?.role === 'technician')
    );
    if (exact) return exact;
    if (
      currentUser?.username === 'vantuan_tech' ||
      currentUser?.id === 'usr-worker-1'
    ) {
      return technicians.find((t) => t.id === 'tech-1') || technicians[0];
    }
    return {
      id: currentUser?.id || 'tech-new',
      userId: currentUser?.id || 'tech-new',
      fullName: currentUser?.fullName || 'Kỹ thuật viên mới',
      phone: currentUser?.phone || '0905 000 000',
      address: currentUser?.address || 'Quận Hải Châu, TP. Đà Nẵng',
      specialty: 'Kỹ thuật viên sửa chữa dân dụng',
      experienceYears: 2,
      categoryCodes: ['electric'],
      operatingAreas: ['Hải Châu'],
      certificates: [],
      approvalStatus: 'pending',
      rejectionReason: '',
    };
  }, [technicians, currentUser]);

  const [formData, setFormData] = useState(() => ({
    fullName: currentTech?.fullName || currentUser?.fullName || '',
    phone: currentTech?.phone || currentUser?.phone || '',
    address:
      currentTech?.address ||
      currentUser?.address ||
      'Quận Hải Châu, TP. Đà Nẵng',
    specialty: currentTech?.specialty || 'Kỹ thuật viên sửa chữa dân dụng',
    experienceYears: currentTech?.experienceYears ?? 2,
    categoryCodes:
      currentTech?.categoryCodes?.length > 0
        ? currentTech.categoryCodes
        : ['electric'],
    operatingAreas:
      currentTech?.operatingAreas?.length > 0
        ? currentTech.operatingAreas
        : ['Hải Châu'],
    certificates: normalizeCertificatesList(currentTech?.certificates),
    bio: 'Kỹ thuật viên chuyên ngành sửa chữa thiết bị gia đình tại khu vực TP. Đà Nẵng. Cam kết sửa đúng bệnh, đúng giá niêm yết.',
  }));

  useEffect(() => {
    if (!currentTech) return;
    setFormData((prev) => ({
      ...prev,
      fullName: currentTech.fullName || prev.fullName,
      phone: currentTech.phone || prev.phone,
      address: currentTech.address || prev.address,
      specialty: currentTech.specialty || prev.specialty,
      experienceYears: currentTech.experienceYears ?? prev.experienceYears,
      categoryCodes:
        currentTech.categoryCodes?.length > 0
          ? currentTech.categoryCodes
          : prev.categoryCodes,
      operatingAreas:
        currentTech.operatingAreas?.length > 0
          ? currentTech.operatingAreas
          : prev.operatingAreas,
      certificates: normalizeCertificatesList(currentTech.certificates),
    }));
  }, [currentTech?.id, currentTech?.approvalStatus]);

  // Form thêm giấy tờ / chứng chỉ mới có cấu trúc chuẩn
  const [newDoc, setNewDoc] = useState({
    docType: 'vocational',
    title: '',
    docNumber: '',
    issuer: CREDENTIAL_TYPES.vocational.defaultIssuer,
    issuedDate: '2026-01-15',
    expiryDate: '',
    proofImageUrl: '',
  });
  const [docFormError, setDocFormError] = useState('');
  const [complianceError, setComplianceError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const availableAreas = [
    'Hải Châu',
    'Thanh Khê',
    'Sơn Trà',
    'Ngũ Hành Sơn',
    'Liên Chiểu',
    'Cẩm Lệ',
    'Hòa Vang',
  ];

  const compliance = useMemo(
    () =>
      evaluateWorkerCompliance(formData.certificates, formData.categoryCodes),
    [formData.certificates, formData.categoryCodes]
  );

  const handleToggleCategory = (code) => {
    setComplianceError('');
    setFormData((prev) => {
      const exists = prev.categoryCodes.includes(code);
      return {
        ...prev,
        categoryCodes: exists
          ? prev.categoryCodes.filter((c) => c !== code)
          : [...prev.categoryCodes, code],
      };
    });
  };

  const handleToggleArea = (area) => {
    setFormData((prev) => {
      const exists = prev.operatingAreas.includes(area);
      return {
        ...prev,
        operatingAreas: exists
          ? prev.operatingAreas.filter((a) => a !== area)
          : [...prev.operatingAreas, area],
      };
    });
  };

  const handleDocTypeChange = (typeCode) => {
    const meta = CREDENTIAL_TYPES[typeCode] || CREDENTIAL_TYPES.vocational;
    let defaultExp = '';
    if (meta.hasExpiry) {
      const twoYearsLater = new Date();
      twoYearsLater.setFullYear(twoYearsLater.getFullYear() + 2);
      defaultExp = twoYearsLater.toISOString().slice(0, 10);
    }
    setNewDoc((prev) => ({
      ...prev,
      docType: typeCode,
      title:
        typeCode === 'identity'
          ? 'CCCD gắn chip 2 mặt'
          : typeCode === 'judicial'
          ? 'Phiếu Lý lịch tư pháp số 1'
          : typeCode === 'safety_card'
          ? 'Thẻ An toàn điện Nhóm 3 — Bậc 4/5'
          : '',
      issuer: meta.defaultIssuer,
      expiryDate: defaultExp,
    }));
    setDocFormError('');
  };

  const handleProofFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewDoc((prev) => ({ ...prev, proofImageUrl: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCredential = () => {
    setDocFormError('');
    if (!newDoc.title.trim()) {
      setDocFormError('Vui lòng nhập tên văn bằng / giấy tờ thẩm định.');
      return;
    }
    if (!newDoc.docNumber.trim()) {
      setDocFormError('Vui lòng nhập số hiệu giấy tờ hoặc mã định danh.');
      return;
    }
    if (newDoc.docType === 'safety_card' && !newDoc.expiryDate) {
      setDocFormError(
        'Thẻ An toàn lao động / An toàn điện Nhóm 3 bắt buộc có ngày hết hạn (chu kỳ 24 tháng theo NĐ 44/2016/NĐ-CP).'
      );
      return;
    }

    const added = {
      id: 'cred-' + Date.now(),
      docType: newDoc.docType,
      title: newDoc.title.trim(),
      docNumber: newDoc.docNumber.trim(),
      issuer:
        newDoc.issuer.trim() ||
        CREDENTIAL_TYPES[newDoc.docType]?.defaultIssuer ||
        'Cơ quan có thẩm quyền',
      issuedDate: newDoc.issuedDate || new Date().toISOString().slice(0, 10),
      expiryDate: newDoc.expiryDate || '',
      proofImageUrl:
        newDoc.proofImageUrl ||
        'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
      verified: false,
    };

    setFormData((prev) => ({
      ...prev,
      certificates: [...prev.certificates, added],
    }));
    setComplianceError('');
    setNewDoc({
      docType: 'vocational',
      title: '',
      docNumber: '',
      issuer: CREDENTIAL_TYPES.vocational.defaultIssuer,
      issuedDate: '2026-01-15',
      expiryDate: '',
      proofImageUrl: '',
    });
  };

  const handleQuickFillSampleDocs = () => {
    const today = new Date().toISOString().slice(0, 10);
    const twoYears = new Date();
    twoYears.setFullYear(twoYears.getFullYear() + 2);
    const expStr = twoYears.toISOString().slice(0, 10);

    const sampleDocs = [
      {
        id: 'cred-id-' + Date.now(),
        docType: 'identity',
        title: 'CCCD gắn chip 2 mặt',
        docNumber: '048095008812',
        issuer: 'Cục Cảnh sát QLHC về TTXH',
        issuedDate: '2024-06-10',
        expiryDate: '',
        proofImageUrl:
          'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
        verified: false,
      },
      {
        id: 'cred-jud-' + (Date.now() + 1),
        docType: 'judicial',
        title: 'Phiếu Lý lịch tư pháp số 1 (Không tiền án)',
        docNumber: 'LLTP-ĐN-2026-4412',
        issuer: 'Sở Tư pháp TP. Đà Nẵng',
        issuedDate: today,
        expiryDate: '',
        proofImageUrl:
          'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
        verified: false,
      },
      {
        id: 'cred-saf-' + (Date.now() + 2),
        docType: 'safety_card',
        title: 'Thẻ An toàn điện Nhóm 3 — Bậc 4/5 (NĐ 44/2016/NĐ-CP)',
        docNumber: 'ATĐ-ĐN-8892',
        issuer: 'Trung tâm Kiểm định Kỹ thuật An toàn Khu vực III — Đà Nẵng',
        issuedDate: today,
        expiryDate: expStr,
        proofImageUrl:
          'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80',
        verified: false,
      },
    ];
    setFormData((prev) => ({ ...prev, certificates: sampleDocs }));
    setComplianceError('');
  };

  const handleRemoveCert = (certId) => {
    setFormData((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((c) => c.id !== certId),
    }));
  };

  const saveWorkerData = (skipStrictCompliance = false) => {
    setComplianceError('');

    if (!skipStrictCompliance && !compliance.isFullyCompliant) {
      setComplianceError(
        `Hồ sơ chưa đủ 3 nhóm giấy tờ pháp lý bắt buộc: Thiếu ${compliance.missingRequirements.join(
          '; '
        )}. Vui lòng bổ sung bên dưới (hoặc bấm "Lưu tạm chuyên môn & khu vực").`
      );
      return;
    }

    upsertWorkerProfile?.({
      id: currentTech?.id || currentUser?.id || 'tech-1',
      userId: currentUser?.id || currentTech?.userId || 'tech-1',
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      lat: formData.lat,
      lng: formData.lng,
      specialty: formData.specialty,
      experienceYears: formData.experienceYears,
      categoryCodes: formData.categoryCodes,
      operatingAreas: formData.operatingAreas,
      certificates: formData.certificates,
      bio: formData.bio,
    });
    updateProfile?.({
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveWorkerData(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Status Alert */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 flex-shrink-0">
              <UserCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Hồ sơ Năng lực &amp; Thẩm định Pháp lý Kỹ thuật viên
                </h1>
                <ApprovalStatusBadge
                  status={currentTech?.approvalStatus || 'approved'}
                />
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Khai báo chuyên môn, khu vực Đà Nẵng và bộ hồ sơ 3 tầng (Định danh CCCD · Lý lịch tư pháp · Thẻ An toàn điện NĐ 44)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className="font-mono text-xs font-semibold px-2.5 py-1.5 bg-slate-100 text-slate-600 rounded-xl">
              ID: {String(currentTech?.id || 'tech-1').slice(0, 8)}
            </span>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Tài khoản &amp; Đổi mật khẩu</span>
            </Link>
          </div>
        </div>

        {/* Thông báo tình trạng duyệt hồ sơ */}
        {currentTech?.approvalStatus === 'pending' && (
          <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-800">
                Hồ sơ đang chờ Ban Quản trị RADIX đối chiếu giấy tờ gốc
              </p>
              <p className="text-amber-700 mt-0.5 text-xs leading-relaxed">
                Bộ phận thẩm định sẽ kiểm tra số CCCD gắn chip, Phiếu Lý lịch tư pháp và hạn hiệu lực Thẻ An toàn điện trước khi mở quyền nhận đơn tự động.
              </p>
            </div>
          </div>
        )}

        {currentTech?.approvalStatus === 'rejected' && (
          <div className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-rose-800">
                Hồ sơ bị từ chối — Cần bổ sung giấy tờ pháp lý
              </p>
              <p className="text-rose-700 mt-0.5 text-xs">
                <span className="font-semibold">Lý do từ Admin:</span>{' '}
                {currentTech.rejectionReason}
              </p>
            </div>
          </div>
        )}

        {currentTech?.approvalStatus === 'approved' && (
          <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-emerald-800">
                Hồ sơ đạt chuẩn Pháp lý &amp; An toàn lao động (Cộng +{Math.round(compliance.reputationBonusPct * 100)}% điểm năng lực S₂)
              </p>
              <p className="text-emerald-700 mt-0.5 text-xs">
                Tài khoản của bạn được kích hoạt đầy đủ trên trạm điều phối tự động TP. Đà Nẵng.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Form chi tiết */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Thông tin cơ bản */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600" />
            <span>1. Thông tin nghề nghiệp &amp; Liên hệ</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Họ và tên kỹ thuật viên (Khớp CCCD)
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Số điện thoại định danh
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Chức danh chuyên môn
              </label>
              <input
                type="text"
                required
                value={formData.specialty}
                onChange={(e) =>
                  setFormData({ ...formData, specialty: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
                placeholder="VD: Kỹ sư Điện dân dụng & Điện lạnh Inverter"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Số năm kinh nghiệm thực tế
              </label>
              <input
                type="number"
                min="0"
                max="40"
                required
                value={formData.experienceYears}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    experienceYears: Number(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm font-mono"
              />
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <label className="block text-sm font-semibold text-slate-700">
                Địa chỉ thường trú / Trạm xuất phát tại Đà Nẵng (Gõ gợi ý &amp; ghim trên bản đồ)
              </label>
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
                const stationCoords =
                  formData.lat && formData.lng
                    ? { lat: formData.lat, lng: formData.lng }
                    : currentTech?.lat && currentTech?.lng
                    ? { lat: currentTech.lat, lng: currentTech.lng }
                    : resolveDaNangCoords(formData.address);
                return (
                  <CompactMapPicker
                    lat={stationCoords.lat}
                    lng={stationCoords.lng}
                    heightClass="h-52"
                    label="Kéo thả ghim xanh tới đúng vị trí trạm xuất phát của bạn tại Đà Nẵng"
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
            </div>
          </div>
        </div>

        {/* 2. Nhóm dịch vụ sửa chữa đảm nhận */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>2. Nhóm dịch vụ đảm nhận</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Lưu ý: Khi chọn nhóm <strong>Điện dân dụng, Điện lạnh hoặc Chống thấm trên cao</strong>, pháp luật Việt Nam (Nghị định 44/2016/NĐ-CP) bắt buộc phải có <strong>Thẻ An toàn lao động / An toàn điện Nhóm 3 còn hạn 24 tháng</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {categories.map((cat) => {
              const checked = formData.categoryCodes.includes(cat.code);
              return (
                <label
                  key={cat.id}
                  onClick={() => handleToggleCategory(cat.code)}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'border-blue-500 bg-blue-50/50 shadow-2xs'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {}}
                    className="mt-0.5 h-4 w-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-slate-900">
                      {cat.name}
                    </span>
                    <span className="block text-xs text-slate-500 line-clamp-1 mt-0.5">
                      {cat.shortDesc}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* 3. Khu vực hoạt động */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <span>3. Quận / Huyện phụ trách tại TP. Đà Nẵng</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {availableAreas.map((area) => {
              const active = formData.operatingAreas.includes(area);
              return (
                <button
                  type="button"
                  key={area}
                  onClick={() => handleToggleArea(area)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {area} {active && '✓'}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. CHỨNG CHỈ HÀNH NGHỀ & HỒ SƠ THẨM ĐỊNH PHÁP LÝ 3 TẦNG */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <span>4. Chứng chỉ hành nghề &amp; Giấy tờ thẩm định pháp lý</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Áp dụng quy chuẩn đối tác tại nhà: Định danh CCCD, Lý lịch tư pháp số 1, Thẻ An toàn điện Nhóm 3 (NĐ 44/2016/NĐ-CP) &amp; Văn bằng nghề
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              {!compliance.isFullyCompliant && (
                <button
                  type="button"
                  onClick={handleQuickFillSampleDocs}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold transition-colors"
                >
                  + Điền nhanh đủ 3 giấy tờ mẫu (Test nhanh)
                </button>
              )}
              <div className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold whitespace-nowrap">
                Hệ số cộng điểm năng lực S₂:{' '}
                <strong className="font-mono">
                  +{Math.round(compliance.reputationBonusPct * 100)}%
                </strong>
              </div>
            </div>
          </div>

          {/* 3-Pillar Compliance Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                compliance.hasIdentity
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50/70 border-rose-200 text-rose-900'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                  compliance.hasIdentity ? 'text-emerald-600' : 'text-rose-500'
                }`}
              />
              <div>
                <p className="font-bold">1. CCCD gắn chip (Bắt buộc)</p>
                <p className="text-[11px] opacity-80 mt-0.5">
                  {compliance.hasIdentity
                    ? 'Đã khai báo định danh công dân'
                    : 'Chưa nộp CCCD 2 mặt'}
                </p>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                compliance.hasJudicial
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50/70 border-rose-200 text-rose-900'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                  compliance.hasJudicial ? 'text-emerald-600' : 'text-rose-500'
                }`}
              />
              <div>
                <p className="font-bold">2. Lý lịch tư pháp / VNeID (Bắt buộc)</p>
                <p className="text-[11px] opacity-80 mt-0.5">
                  {compliance.hasJudicial
                    ? 'Đã có xác nhận nhân thân không tiền án'
                    : 'Chưa có Lý lịch tư pháp số 1'}
                </p>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                !compliance.requiresSafetyCard || compliance.hasValidSafetyCard
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              <Award
                className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                  !compliance.requiresSafetyCard || compliance.hasValidSafetyCard
                    ? 'text-emerald-600'
                    : 'text-amber-600'
                }`}
              />
              <div>
                <p className="font-bold">
                  3. Thẻ An toàn điện Nhóm 3{' '}
                  {compliance.requiresSafetyCard ? '(Bắt buộc)' : '(Khuyến khích)'}
                </p>
                <p className="text-[11px] opacity-80 mt-0.5">
                  {compliance.hasExpiredSafetyCard
                    ? 'Cảnh báo: Thẻ hiện tại đã quá hạn 24 tháng!'
                    : compliance.hasValidSafetyCard
                    ? 'Còn hạn hiệu lực theo NĐ 44/2016/NĐ-CP'
                    : compliance.requiresSafetyCard
                    ? 'Bắt buộc cho nhóm Điện / Điều hòa / Chống thấm'
                    : 'Cộng thêm +5% điểm uy tín nếu bổ sung'}
                </p>
              </div>
            </div>
          </div>

          {/* Danh sách giấy tờ đã khai báo */}
          <div className="space-y-3">
            {formData.certificates.map((cert) => {
              const expStatus = getCertExpiryStatus(cert);
              const meta =
                CREDENTIAL_TYPES[cert.docType] || CREDENTIAL_TYPES.vocational;

              return (
                <div
                  key={cert.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    expStatus === 'expired'
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-slate-50/80 border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={cert.proofImageUrl}
                      alt={cert.title}
                      className="w-14 h-14 rounded-lg object-cover border border-slate-200 flex-shrink-0 bg-white"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                          {meta.shortLabel}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 truncate">
                          {cert.title}
                        </h4>
                        {cert.verified ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                            ✓ Đã đối chiếu bản gốc
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                            Chờ Admin đối chiếu
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600">
                        Số hiệu: <strong className="font-mono">{cert.docNumber}</strong> · Nơi cấp:{' '}
                        <strong>{cert.issuer}</strong>
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span>Ngày cấp: {cert.issuedDate}</span>
                        {cert.expiryDate && (
                          <span
                            className={`font-semibold ${
                              expStatus === 'expired'
                                ? 'text-rose-600'
                                : expStatus === 'expiring_soon'
                                ? 'text-amber-600'
                                : 'text-emerald-700'
                            }`}
                          >
                            • Hạn hiệu lực: {cert.expiryDate}{' '}
                            {expStatus === 'expired'
                              ? '(ĐÃ QUÁ HẠN 24 THÁNG)'
                              : expStatus === 'expiring_soon'
                              ? '(Sắp hết hạn)'
                              : '(Còn hạn)'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveCert(cert.id)}
                    title="Xóa giấy tờ này"
                    className="self-end sm:self-center p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Form Bổ sung Giấy tờ / Chứng chỉ mới */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Bổ sung Giấy tờ pháp lý / Chứng chỉ mới</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phân loại hồ sơ *
                </label>
                <select
                  value={newDoc.docType}
                  onChange={(e) => handleDocTypeChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:ring-2 focus:ring-blue-600"
                >
                  {Object.values(CREDENTIAL_TYPES).map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên văn bằng / giấy tờ *
                </label>
                <input
                  type="text"
                  value={newDoc.title}
                  onChange={(e) =>
                    setNewDoc((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="VD: Thẻ An toàn điện Nhóm 3 — Bậc 4/5"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Số hiệu giấy tờ / Mã thẻ *
                </label>
                <input
                  type="text"
                  value={newDoc.docNumber}
                  onChange={(e) =>
                    setNewDoc((prev) => ({ ...prev, docNumber: e.target.value }))
                  }
                  placeholder="VD: ATĐ-KV3-8890 hoặc 048091***452"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono text-slate-900 focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cơ quan / Đơn vị cấp
                </label>
                <input
                  type="text"
                  value={newDoc.issuer}
                  onChange={(e) =>
                    setNewDoc((prev) => ({ ...prev, issuer: e.target.value }))
                  }
                  placeholder="VD: Sở Tư pháp TP. Đà Nẵng / CĐ Công nghệ Đà Nẵng"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ngày cấp
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={newDoc.issuedDate}
                    onChange={(e) =>
                      setNewDoc((prev) => ({
                        ...prev,
                        issuedDate: e.target.value,
                      }))
                    }
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ngày hết hạn{' '}
                  {newDoc.docType === 'safety_card'
                    ? '(Bắt buộc — hạn 24 tháng) *'
                    : '(Để trống nếu vô thời hạn)'}
                </label>
                <input
                  type="date"
                  value={newDoc.expiryDate}
                  onChange={(e) =>
                    setNewDoc((prev) => ({
                      ...prev,
                      expiryDate: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono text-slate-900"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>Đính kèm ảnh chụp bản gốc</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProofFileChange}
                    className="hidden"
                  />
                </label>
                {newDoc.proofImageUrl && (
                  <span className="text-xs text-emerald-700 font-medium">
                    ✓ Đã tải ảnh minh chứng
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleAddCredential}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm vào hồ sơ thẩm định</span>
              </button>
            </div>

            {docFormError && (
              <p className="text-xs text-rose-600 font-medium">{docFormError}</p>
            )}
          </div>
        </div>

        {/* Compliance Error or Save Success */}
        {complianceError && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-xs sm:text-sm font-medium">
            <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <span>{complianceError}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>
              Đã lưu hồ sơ năng lực &amp; bộ giấy tờ thẩm định thành công!
            </span>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          {!compliance.isFullyCompliant && (
            <button
              type="button"
              onClick={() => saveWorkerData(true)}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold transition-colors text-xs sm:text-sm"
            >
              Lưu tạm chuyên môn &amp; khu vực
            </button>
          )}
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm transition-colors flex items-center gap-2 text-sm"
          >
            <Save className="w-4 h-4" />
            <span>Lưu &amp; Gửi thẩm định hồ sơ</span>
          </button>
        </div>
      </form>
    </div>
  );
};
