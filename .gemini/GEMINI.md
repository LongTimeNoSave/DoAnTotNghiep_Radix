# Quy tắc & Kiến trúc Dự án — RADIX Repair Platform

## 1. Tổng quan & Phạm vi
- **Tên đề tài:** Hệ thống website kết nối dịch vụ sửa chữa tại nhà (**RADIX Repair Platform**).
- **Ngôn ngữ giao diện & phản hồi:** **Tiếng Việt** hoàn toàn, câu từ rõ ràng, thân thiện, thực tế.
- **Phạm vi địa lý mặc định:** **TP. Đà Nẵng** (các quận/huyện: Hải Châu, Thanh Khê, Sơn Trà, Ngũ Hành Sơn, Liên Chiểu, Cẩm Lệ, Hòa Vang). Không dùng địa chỉ TP.HCM hay Hà Nội trong dữ liệu mẫu mới.

## 2. Ngăn xếp công nghệ & Cấu trúc thư mục
- **Frontend (`frontend/`):** React 19, Vite 8, React Router v7, Tailwind CSS, Lucide-React.
  - State & Mock API: `src/context/AuthContext.jsx`, `src/context/AppContext.jsx`, `src/data/mockData.js`, `src/services/mockApi.js` (đồng bộ `localStorage`).
  - Phân hệ module hóa theo domain: `src/modules/public/`, `src/modules/client/`, `src/modules/worker/`, `src/modules/admin/`.
  - Component dùng chung: `src/components/common/` (`Navbar`, `Footer`, `AIChatWidget`, `Modal`, `DirectBookingModal`, `TechnicianProfileModal`, `RatingStars`, `StatusBadge`).
- **Backend (`home_repair/`):** Django 6.x, Django REST Framework, SimpleJWT, PostgreSQL + PostGIS (GeoDjango).
  - Các app domain: `users`, `orders`, `matching`, `pricing`, `reputation`.
- **Tài liệu theo dõi:** `PROGRESS.md` (checklist tính năng) và `KIEN_TRUC_HE_THONG.md` (kiến trúc hệ thống).

## 3. Quy chuẩn Giao diện & Design System
- **Bảng màu chủ đạo (Clean Marketplace):**
  - Nền chính: Trắng (`#ffffff`) và Xám nhạt sạch (`#f8fafc` / `slate-50`).
  - Chữ chính: `#0f172a` (`slate-900`), chữ phụ: `#475569` (`slate-600`).
  - Màu nhấn chính (Primary): Xanh kỹ thuật `#2563eb` (`blue-600`), hover `#1d4ed8` (`blue-700`).
  - Trạng thái tích cực / sẵn sàng: `#059669` (`emerald-600`).
  - **Cấm dùng:** Tông tím (`violet`, `purple`, `indigo`) hoặc các dải gradient lòe loẹt kiểu AI-slop.
- **Typography:**
  - Tiêu đề & nội dung: **Schibsted Grotesk**.
  - Số liệu giá cả, mã đơn, điểm số, phần trăm: **JetBrains Mono** (`font-mono`).
- **Bảo toàn cấu trúc ứng dụng:** Khi nâng cấp hoặc chỉnh sửa giao diện, giữ nguyên bố cục chức năng cốt lõi: thanh Demo Switcher chuyển vai trò trên Navbar, Split Hero, tìm kiếm thợ theo tên, lưu thợ yêu thích, AI Chatbot Widget, khung chat trực tiếp, dashboard thợ/admin và cấu hình trọng số `w1..w4`.

## 4. Quy tắc Nghiệp vụ & Thuật toán
- **Phân quyền 4 vai trò (RBAC):** `customer` (Khách hàng), `technician` (Thợ sửa chữa), `admin` (Quản trị viên), `guest` (Vãng lai).
- **Thuật toán Ghép cặp Đa tiêu chí (MCDM):**
  - Lọc thợ đúng chuyên môn và đã được Admin phê duyệt (`approvalStatus === 'approved'`).
  - Tính **Matching Score** dựa trên 4 trọng số: $w_1$ (Khoảng cách), $w_2$ (Điểm uy tín), $w_3$ (Tỷ lệ nhận việc), $w_4$ (Tình trạng rảnh).
  - Bắt buộc đảm bảo ràng buộc: $w_i \ge 0$ và $w_1 + w_2 + w_3 + w_4 = 1.0$.
- **Vòng đời đơn hàng (State Machine):** `pending` → `accepted` → `in_progress` → `completed` → `finished` (hoặc `cancelled`).

## 5. Quy tắc Lập trình & Kiểm thử
- **Không trùng lặp code:** Tái sử dụng component và modal dùng chung thay vì copy-paste giữa các trang.
- **Kiểm tra trước khi hoàn tất:** Sau mọi chỉnh sửa ở `frontend/`, bắt buộc chạy `npm --prefix frontend run build` để xác nhận không có lỗi biên dịch.
- **Responsive:** Giao diện phải hiển thị gọn gàng, không tràn ngang trên cả Desktop (`1440px`) và Mobile (`390px`).

## 6. Quy tắc Quản lý Tiến độ (Bắt buộc)
- Luôn duy trì và cập nhật file `PROGRESS.md` ở thư mục gốc dự án sau mỗi lần hoàn thành một component hoặc một chức năng.
- Trong `PROGRESS.md`, đánh dấu `[x]` vào các mục đã xong, `[~]` vào mục đang làm dở (kèm ghi chú tên file đang sửa và bước tiếp theo cần làm).
- Chia nhỏ công việc theo từng file/component hoàn chỉnh, tuyệt đối không để file ở trạng thái lỗi cú pháp giữa chừng.
