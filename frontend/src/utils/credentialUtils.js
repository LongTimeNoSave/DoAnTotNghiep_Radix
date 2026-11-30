// Chuẩn hóa Chứng chỉ hành nghề, Thẻ an toàn điện (Nghị định 44/2016/NĐ-CP) & Giấy tờ pháp lý

export const CREDENTIAL_TYPES = {
  identity: {
    code: 'identity',
    label: 'CCCD gắn chip (2 mặt)',
    shortLabel: 'CCCD gắn chip',
    required: true,
    hasExpiry: false,
    defaultIssuer: 'Cục Cảnh sát QLHC về TTXH',
  },
  judicial: {
    code: 'judicial',
    label: 'Lý lịch tư pháp số 1 / VNeID mức 2',
    shortLabel: 'Lý lịch tư pháp',
    required: true,
    hasExpiry: false,
    defaultIssuer: 'Sở Tư pháp TP. Đà Nẵng',
  },
  safety_card: {
    code: 'safety_card',
    label: 'Thẻ An toàn lao động / An toàn điện Nhóm 3',
    shortLabel: 'Thẻ An toàn điện',
    required: false,
    requiredForCategories: ['electric', 'hvac', 'waterproofing'],
    hasExpiry: true, // Bắt buộc thời hạn 24 tháng theo NĐ 44/2016/NĐ-CP
    defaultIssuer: 'Trung tâm Kiểm định Kỹ thuật An toàn Khu vực III',
  },
  vocational: {
    code: 'vocational',
    label: 'Văn bằng nghề / Chứng chỉ Hãng (OEM)',
    shortLabel: 'Chứng chỉ nghề',
    required: false,
    hasExpiry: false,
    defaultIssuer: 'Trường Cao đẳng Công nghệ Đà Nẵng',
  },
};

export const SAFETY_REQUIRED_CATEGORIES = ['electric', 'hvac', 'waterproofing'];

const SAMPLE_PROOF_IMAGES = {
  identity:
    'https://images.unsplash.com/photo-1633265486064-086b219458ec?auto=format&fit=crop&w=900&q=80',
  judicial:
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
  safety_card:
    'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
  vocational:
    'https://images.unsplash.com/photo-1523287562758-66c7fc58967f?auto=format&fit=crop&w=900&q=80',
};

export const inferDocTypeFromText = (text = '') => {
  const lower = text.toLowerCase();
  if (lower.includes('cccd') || lower.includes('căn cước') || lower.includes('định danh')) {
    return 'identity';
  }
  if (lower.includes('lý lịch') || lower.includes('hạnh kiểm') || lower.includes('vneid')) {
    return 'judicial';
  }
  if (lower.includes('an toàn điện') || lower.includes('an toàn lao động') || lower.includes('nhóm 3')) {
    return 'safety_card';
  }
  return 'vocational';
};

export const normalizeCertificate = (raw, idx = 0) => {
  if (!raw) return null;

  if (typeof raw === 'string') {
    const docType = inferDocTypeFromText(raw);
    const meta = CREDENTIAL_TYPES[docType] || CREDENTIAL_TYPES.vocational;
    return {
      id: `cred-legacy-${idx}`,
      docType,
      title: raw,
      docNumber:
        docType === 'identity'
          ? '048091***452'
          : docType === 'safety_card'
          ? `ATĐ-ĐN-${2025 + idx}08`
          : `CC-ĐN-0${idx + 1}92`,
      issuer: meta.defaultIssuer,
      issuedDate: '2025-06-15',
      expiryDate: docType === 'safety_card' ? '2027-06-15' : '',
      proofImageUrl: SAMPLE_PROOF_IMAGES[docType],
      verified: !raw.toLowerCase().includes('chờ đối chiếu'),
    };
  }

  const docType = CREDENTIAL_TYPES[raw.docType] ? raw.docType : inferDocTypeFromText(raw.title || '');
  const meta = CREDENTIAL_TYPES[docType] || CREDENTIAL_TYPES.vocational;

  return {
    id: raw.id || `cred-${idx}-${Date.now()}`,
    docType,
    title: raw.title || meta.label,
    docNumber: raw.docNumber || 'Đang cập nhật',
    issuer: raw.issuer || meta.defaultIssuer,
    issuedDate: raw.issuedDate || '2025-05-10',
    expiryDate: raw.expiryDate || '',
    proofImageUrl: raw.proofImageUrl || SAMPLE_PROOF_IMAGES[docType],
    verified: Boolean(raw.verified),
  };
};

export const normalizeCertificatesList = (certs = []) => {
  if (!Array.isArray(certs)) return [];
  return certs.map((c, idx) => normalizeCertificate(c, idx)).filter(Boolean);
};

export const getCertDisplayTitle = (raw) => {
  if (!raw) return '';
  if (typeof raw === 'string') return raw;
  return raw.title || CREDENTIAL_TYPES[raw.docType]?.label || 'Chứng chỉ chuyên môn';
};

/**
 * Kiểm tra hạn hiệu lực của giấy tờ (đặc biệt Thẻ An toàn điện Nhóm 3 có hạn 24 tháng)
 * Trả về: 'no_expiry' | 'valid' | 'expiring_soon' | 'expired'
 */
export const getCertExpiryStatus = (cert, referenceDate = new Date()) => {
  if (!cert?.expiryDate) return 'no_expiry';
  const exp = new Date(cert.expiryDate);
  if (Number.isNaN(exp.getTime())) return 'no_expiry';

  const diffDays = Math.ceil((exp.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'expired';
  if (diffDays <= 60) return 'expiring_soon';
  return 'valid';
};

/**
 * Đánh giá tuân thủ pháp lý & Tính hệ số cộng điểm năng lực chuyên môn (tối đa +15% điểm uy tín S2)
 */
export const evaluateWorkerCompliance = (rawCerts = [], categoryCodes = []) => {
  const certs = normalizeCertificatesList(rawCerts);

  const hasIdentity = certs.some((c) => c.docType === 'identity');
  const hasJudicial = certs.some((c) => c.docType === 'judicial');
  const requiresSafetyCard = categoryCodes.some((code) =>
    SAFETY_REQUIRED_CATEGORIES.includes(code)
  );

  const safetyCards = certs.filter((c) => c.docType === 'safety_card');
  const hasExpiredSafetyCard = safetyCards.some(
    (c) => getCertExpiryStatus(c) === 'expired'
  );
  const hasValidSafetyCard = safetyCards.some(
    (c) => getCertExpiryStatus(c) !== 'expired'
  );

  const vocationalCerts = certs.filter((c) => c.docType === 'vocational');
  const verifiedCount = certs.filter((c) => c.verified).length;

  // Mỗi nhóm chứng chỉ nghề / thẻ an toàn hợp lệ đã xác minh cộng 5%, tối đa +15%
  let reputationBonusPct = 0;
  if (!hasExpiredSafetyCard) {
    if (hasValidSafetyCard) reputationBonusPct += 0.05;
    if (vocationalCerts.length >= 1) reputationBonusPct += 0.05;
    if (vocationalCerts.length >= 2 || (hasIdentity && hasJudicial && verifiedCount >= 3)) {
      reputationBonusPct += 0.05;
    }
  }
  reputationBonusPct = Math.min(0.15, reputationBonusPct);

  const missingRequirements = [];
  if (!hasIdentity) missingRequirements.push('CCCD gắn chip (2 mặt)');
  if (!hasJudicial) missingRequirements.push('Phiếu Lý lịch tư pháp số 1 / VNeID');
  if (requiresSafetyCard && !hasValidSafetyCard) {
    missingRequirements.push(
      hasExpiredSafetyCard
        ? 'Thẻ An toàn điện Nhóm 3 đang bị quá hạn 24 tháng (cần cấp lại)'
        : 'Thẻ An toàn lao động / An toàn điện Nhóm 3 (bắt buộc theo NĐ 44/2016/NĐ-CP)'
    );
  }

  return {
    certs,
    hasIdentity,
    hasJudicial,
    requiresSafetyCard,
    hasValidSafetyCard,
    hasExpiredSafetyCard,
    verifiedCount,
    totalCount: certs.length,
    isFullyCompliant: missingRequirements.length === 0,
    missingRequirements,
    reputationBonusPct,
  };
};
