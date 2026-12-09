# RADIX — Nền tảng Điều phối Dịch vụ Sửa chữa Nhà cửa Thông minh

![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite%20%2B%20TailwindCSS-2563EB?style=flat-square)
![Django](https://img.shields.io/badge/Backend-Django%20REST%20Framework-0D9488?style=flat-square)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20%2B%20PostGIS-1E40AF?style=flat-square)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20RBAC-0F172A?style=flat-square)

**RADIX** là hệ thống web kết nối và điều phối kỹ thuật viên sửa chữa nhà cửa tại **TP. Đà Nẵng** (Điện dân dụng, Ống nước, Điện lạnh, Điện gia dụng, Khóa, Chống thấm), tích hợp **lọc không gian PostGIS**, **chấm điểm đa tiêu chí MCDM ($w_1..w_4$)**, **điểm uy tín Bayesian kết hợp suy giảm theo thời gian**, **bản đồ lộ trình Leaflet + OpenStreetMap + OSRM** và **thanh toán VietQR 24/7**.

---

## Tính năng chính theo vai trò

### 1. Khách hàng (Customer)
- **Gợi ý địa chỉ 2 tầng & Bảng giá 0đ khảo sát:** Gợi ý trục đường/khu vực TP. Đà Nẵng tức thì, niêm yết khoảng giá công khai.
- **Điều phối tự động 1 chạm (Auto-Dispatch):** Quét PostGIS + chấm điểm MCDM ($w_1$ khoảng cách, $w_2$ uy tín, $w_3$ tỷ lệ nhận việc, $w_4$ mức độ sẵn sàng) để ghép thợ phù hợp nhất.
- **Quản lý đơn hàng 3 tab (`Đang diễn ra` · `Lịch hẹn` · `Lịch sử`):** Chặn đặt trùng đơn cấp tốc cùng hạng mục, theo dõi bản đồ lộ trình thực tế, thanh toán **Tiền mặt / VietQR động NAPAS 24/7** và cấp **Thẻ Bảo hành Điện tử 30 ngày**.
- **Chat trực tiếp kèm ảnh hiện trường & Thông báo 3 lớp:** Gửi ảnh nén tự động + phóng to toàn màn hình (Lightbox), thông báo tin nhắn mới ở Toast góc màn hình, Chuông Navbar và huy hiệu đếm số tin chưa đọc.

### 2. Kỹ thuật viên (Technician)
- **Buồng lái tập trung (`Single-Job Focus Cockpit`):** Quản lý từng ca thi công theo luồng 5 bước, khóa tối đa 1 ca cấp tốc đang làm và hỗ trợ nhận trước lịch hẹn cách nhau tối thiểu **2 giờ**.
- **Hồ sơ Pháp lý 3 Tầng (Nghị định 44/2016/NĐ-CP):** Quản lý CCCD gắn chip, Lý lịch tư pháp số 1, Thẻ An toàn điện Nhóm 3 (theo dõi hạn 24 tháng) và Chứng chỉ nghề.

### 3. Quản trị viên (Admin)
- **Dashboard số liệu PostgreSQL trực tiếp:** Theo dõi doanh thu, chi phí trung bình, tổng đơn, biểu đồ đường cong kép 12 tháng và tỷ trọng trạng thái đơn (hỗ trợ Light / Dark Mode).
- **Thẩm định hồ sơ thợ & Kiểm duyệt:** Đối chiếu giấy tờ 3 tầng, cấu hình động trọng số thuật toán MCDM ($\sum w_i = 1.0$), quản lý người dùng, danh mục giá, khiếu nại và đánh giá.

---

## Cấu trúc mã nguồn

```text
DoAnTotNghiep/
├── home_repair/          # Backend Django REST Framework + PostgreSQL / PostGIS
│   ├── config/           # Cấu hình Django, JWT, CORS, URL routing
│   ├── users/            # Tài khoản, phân quyền RBAC, hồ sơ thợ & seed_demo_data
│   ├── pricing/          # Danh mục dịch vụ & bảng giá niêm yết
│   ├── matching/         # Bộ máy lọc PostGIS & xếp hạng MCDM
│   ├── orders/           # Vòng đời đơn hàng 5 bước, VietQR, bảo hành & Chat ảnh
│   └── reputation/       # Đánh giá uy tín Bayesian + Time-Decay & Tranh chấp
├── frontend/             # Frontend React + Vite + Tailwind CSS + Leaflet/OSRM
│   └── src/
│       ├── components/   # Navbar, Bản đồ, Modal đặt lịch, Toast thông báo
│       ├── context/      # AuthContext, AppContext, UIContext
│       ├── modules/      # Giao diện Public, Client, Worker, Admin
│       └── services/     # Kết nối REST API (axiosClient, backendApi)
└── run_all.bat           # Khởi chạy nhanh đồng thời Backend (8000) & Frontend (5173)
```

---

## Hướng dẫn cài đặt & Chạy nhanh

### Yêu cầu môi trường
- **Python 3.11+** & **PostgreSQL 15+ (có extension PostGIS)**
- **Node.js 18+** & **npm**

### 1. Cài đặt Backend
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r home_repair/requirements.txt
python home_repair/manage.py migrate
python home_repair/manage.py seed_demo_data
```

### 2. Cài đặt Frontend
```bash
cd frontend
npm install
```

### 3. Khởi chạy hệ thống
Chạy trực tiếp file `run_all.bat` ở thư mục gốc, hoặc mở 2 cửa sổ terminal:
- **Backend:** `python home_repair/manage.py runserver 8000`
- **Frontend:** `npm --prefix frontend run dev` → truy cập `http://localhost:5173`

---

## Tài khoản Demo mặc định

| Vai trò | Tên đăng nhập | Mật khẩu |
| :--- | :--- | :--- |
| **Khách hàng** | `quochuy` | `password123` |
| **Kỹ thuật viên** | `vantuan_tech` | `password123` |
| **Quản trị viên** | `admin` | `password123` |
