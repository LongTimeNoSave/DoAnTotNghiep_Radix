/**
 * Tiện ích quản lý Ảnh đại diện mặc định dạng Phác họa Trống (Minimalist Architectural Line-Art Sketch)
 * Thay thế hoàn toàn ảnh chân dung người lạ từ kho ảnh mẫu (Unsplash) khi người dùng chưa tải avatar riêng.
 */

const SKETCH_SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" fill="none">
  <rect width="160" height="160" fill="#94A3B8" fill-opacity="0.14"/>
  <!-- Đường gióng bản vẽ kỹ thuật mờ (Architectural drafting lines) -->
  <line x1="0" y1="36" x2="160" y2="36" stroke="#94A3B8" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 4"/>
  <line x1="0" y1="124" x2="160" y2="124" stroke="#94A3B8" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 4"/>
  <line x1="80" y1="14" x2="80" y2="146" stroke="#94A3B8" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="3 4"/>
  <!-- Vòng phác họa kép nét mảnh -->
  <circle cx="80" cy="80" r="62" stroke="#64748B" stroke-opacity="0.32" stroke-width="1.25"/>
  <path d="M24 64C31 35 58 16 88 19" stroke="#64748B" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Phác họa nét bút chì bóng người trống (Không gương mặt) -->
  <circle cx="80" cy="60" r="21" stroke="#475569" stroke-width="2.2"/>
  <path d="M64 52C67 43 76 38 86 40" stroke="#64748B" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round"/>
  <!-- Nét gạch chéo phác họa nhẹ bên vai (Pencil hatching) -->
  <path d="M40 132C44 109 59 95 80 95C101 95 116 109 120 132" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M46 132C50 114 63 101 80 101" stroke="#64748B" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>
  <line x1="55" y1="122" x2="63" y2="114" stroke="#94A3B8" stroke-opacity="0.45" stroke-width="1.1" stroke-linecap="round"/>
  <line x1="62" y1="126" x2="71" y2="117" stroke="#94A3B8" stroke-opacity="0.45" stroke-width="1.1" stroke-linecap="round"/>
  <line x1="69" y1="129" x2="77" y2="121" stroke="#94A3B8" stroke-opacity="0.45" stroke-width="1.1" stroke-linecap="round"/>
</svg>`;

export const BLANK_AVATAR_SKETCH = `data:image/svg+xml;utf8,${encodeURIComponent(
  SKETCH_SVG_MARKUP
)}`;

/**
 * Kiểm tra xem URL có phải ảnh chân dung kho ảnh mẫu (Unsplash) cũ hay không.
 */
export const isStockAvatarUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  return url.includes('images.unsplash.com');
};

/**
 * Lọc sạch avatar: giữ nguyên nếu người dùng tự tải ảnh thật (data:image/..., blob:..., URL riêng),
 * trả về chuỗi rỗng '' nếu chưa có ảnh hoặc đang dính URL ảnh người lạ từ Unsplash.
 */
export const sanitizeCustomAvatar = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || isStockAvatarUrl(trimmed)) return '';
  if (trimmed === BLANK_AVATAR_SKETCH) return '';
  return trimmed;
};

/**
 * Trả về nguồn ảnh hiển thị cho thẻ <img>:
 * Nếu người dùng đã tải avatar riêng -> hiển thị avatar đó;
 * Ngược lại -> hiển thị Ảnh Phác họa Trống mặc định.
 */
export const resolveAvatarSrc = (url) => {
  const clean = sanitizeCustomAvatar(url);
  return clean || BLANK_AVATAR_SKETCH;
};
