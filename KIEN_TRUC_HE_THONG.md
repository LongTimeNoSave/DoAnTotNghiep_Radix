# TÀI LIỆU CÔNG NGHỆ & KIẾN TRÚC HỆ THỐNG
## ĐỀ TÀI: HỆ THỐNG WEBSITE KẾT NỐI DỊCH VỤ SỬA CHỮA TẠI NHÀ (RADIX REPAIR PLATFORM)

---

## 1. TỔNG QUAN HỆ THỐNG (SYSTEM OVERVIEW)

**RADIX Repair Platform** là nền tảng kỹ thuật số kết nối theo thời gian thực giữa **Khách hàng có nhu cầu sửa chữa dân dụng tại nhà** (Điện, Nước, Điều hòa, Thiết bị gia dụng lớn, Khóa cửa & Bản lề, Chống thấm dột) và **Đội ngũ thợ kỹ thuật sửa chữa độc lập**.

Hệ thống được thiết kế theo mô hình **Client - Server phân tách hoàn toàn (Decoupled Architecture)**:
- **Frontend SPA (Single Page Application)** chịu trách nhiệm hiển thị giao diện, điều hướng mượt mà không tải lại trang và quản lý tương tác người dùng.
- **Backend Service (Django REST Framework)** đóng vai trò là API Gateway và trung tâm xử lý nghiệp vụ, quản lý dữ liệu không gian địa lý qua **PostGIS**.

```mermaid
graph TD
    ClientApp["Frontend Single Page App (React 19 + Vite + Tailwind CSS)"]
    Gateway["API Gateway / Reverse Proxy (Nginx / CORS Middleware)"]
    Backend["Backend Service (Django REST Framework)"]
    SpatialDB[("PostgreSQL 16 + PostGIS")]
    AuthService["JWT Authentication Service"]
    MatchingEngine["MCDM Matching Engine"]

    ClientApp -->|"HTTPS / REST API (JSON)"| Gateway
    Gateway --> Backend
    Backend --> AuthService
    Backend --> MatchingEngine
    Backend --> SpatialDB
    MatchingEngine -->|"Spatial Query (ST_Distance_Sphere)"| SpatialDB
```

---

## 2. NGĂN XẾP CÔNG NGHỆ CHI TIẾT (TECH STACK)

### 2.1. Phân hệ Frontend (Giao diện người dùng)

| Thành phần | Công nghệ / Thư viện | Phiên bản | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| **Core Framework** | **React** | `v19.2` | Xây dựng Single Page Application (SPA), kiến trúc Component-based hiện đại, Virtual DOM tối ưu tốc độ render. |
| **Build Tool** | **Vite** | `v8.3` | HMR (Hot Module Replacement) phản hồi tức thì, tối ưu hóa bundle CSS/JS cho môi trường production. |
| **Routing** | **React Router DOM** | `v7.18` | Định tuyến client-side không reload trang, hỗ trợ Nested Layouts và điều hướng phân quyền vai trò. |
| **Styling** | **Tailwind CSS** | `v3.4+` | CSS Utility-first chuẩn responsive đa nền tảng (Desktop, Tablet, Mobile), tối ưu giao diện sạch, tin cậy. |
| **Icon Library** | **Lucide-React** | `v1.77` | Hệ thống 100+ icon vector SVG sắc nét, đồng bộ phong cách thiết kế hiện đại. |
| **State Management** | **React Context API + Hooks** | Native | `AuthContext` (phiên đăng nhập, demo role switcher), `AppContext` (quản lý trạng thái đơn, thợ, chat, trọng số, đồng bộ `localStorage`). |
| **HTTP Client** | **Axios** | `v1.20` | Xử lý request/response HTTP, cấu hình Interceptor cho JWT Authorization Bearer Token. |

---

### 2.2. Phân hệ Backend & Cơ sở dữ liệu

| Thành phần | Công nghệ | Phiên bản | Vai trò & Lý do lựa chọn |
| :--- | :--- | :--- | :--- |
| **Ngôn ngữ lập trình** | **Python** | `v3.12+` | Cú pháp chuẩn xác, hỗ trợ mạnh mẽ các thuật toán tính toán số học, tối ưu hóa và khoa học dữ liệu. |
| **Web Framework** | **Django & Django REST Framework (DRF)** | `Django 6.1` | Kiến trúc "Batteries-included" chuẩn hóa bảo mật (CSRF, XSS, SQL Injection), hỗ trợ ORM mạnh mẽ và phân quyền API linh hoạt. |
| **Xác thực người dùng** | **SimpleJWT** | `v5.x` | Xác thực người dùng bằng cơ chế Stateless JSON Web Token (`access_token` & `refresh_token`), an toàn và dễ mở rộng. |
| **Hệ quản trị CSDL** | **PostgreSQL** | `v16.x` | RDBMS tiêu chuẩn công nghiệp về toàn vẹn dữ liệu ACID, hỗ trợ concurrency cao. |
| **Xử lý Dữ liệu Địa lý** | **PostGIS Extension (GeoDjango)** | `PostGIS 3.x` | Cung cấp kiểu dữ liệu không gian (`PointField`), tính toán khoảng cách cầu thực tế (`ST_Distance_Sphere`) giữa tọa độ thợ và địa chỉ khách hàng. |

---

## 3. KIẾN TRÚC PHẦN MỀM & CÁC TẦNG CHỨC NĂNG

Hệ thống được thiết kế theo kiến trúc phân tầng (Layered Architecture):

```mermaid
flowchart TD
    subgraph UI_Layer["TẦNG GIAO DIỆN & TRẢI NGHIỆM (PRESENTATION LAYER)"]
        Landing["Public Landing & Auth"]
        ClientUI["Phân hệ Khách hàng (Đăng đơn, Matching, Chat, Nghiệm thu)"]
        WorkerUI["Phân hệ Thợ (Bật/Tắt rảnh, Tiếp nhận đơn, Báo giá)"]
        AdminUI["Phân hệ Quản trị (Duyệt thợ, Trọng số Matching, Khiếu nại)"]
    end

    subgraph State_Layer["TẦNG QUẢN LÝ TRẠNG THÁI (APPLICATION STATE)"]
        AuthCtx["AuthContext (RBAC, Multi-Role Switcher)"]
        AppCtx["AppContext (Data Store, Cache, Business Actions)"]
    end

    subgraph API_Layer["TẦNG DỊCH VỤ & GIAO TIẾP (API INTERFACE)"]
        UserAPI["/api/users/"]
        OrderAPI["/api/orders/"]
        MatchAPI["/api/matching/"]
        PricingAPI["/api/pricing/"]
        ReputationAPI["/api/reputation/"]
    end

    subgraph Domain_Layer["TẦNG XỬ LÝ NGHIỆP VỤ (DOMAIN BUSINESS LOGIC)"]
        MCDMEngine["Thuật toán Ghép cặp Đa tiêu chí (MCDM Matching)"]
        WorkflowEngine["Quản lý Vòng đời Đơn hàng (Order State Machine)"]
        ReputationEngine["Hệ thống Tính điểm Uy tín Thợ (Reputation Calculator)"]
    end

    subgraph Data_Layer["TẦNG DỮ LIỆU (DATABASE & SPATIAL ENGINE)"]
        UserTbl[("Users & Profiles")]
        OrderTbl[("Orders & Chats")]
        SpatialIdx[("Spatial Index (GIST / PostGIS)")]
        CategoryTbl[("Categories & Pricing")]
    end

    UI_Layer --> State_Layer
    State_Layer --> API_Layer
    API_Layer --> Domain_Layer
    Domain_Layer --> Data_Layer
```

---

## 4. THUẬT TOÁN ĐỀ XUẤT GHÉP CẶP ĐA TIÊU CHÍ (MCDM)

### 4.1. Bài toán và Thách thức
Trong dịch vụ sửa chữa gia đình, việc chỉ dựa vào **khoảng cách địa lý** thường dẫn đến thợ gần nhưng tay nghề kém hoặc không rảnh; ngược lại, chỉ dựa vào **điểm đánh giá** sẽ dẫn đến tình trạng thợ ở quá xa, khách phải chờ đợi lâu và chi phí di chuyển bị đội lên.

### 4.2. Mô hình Toán học
Hệ thống giải quyết bài toán tối ưu bằng phương pháp **Đánh giá Đa tiêu chí (Multi-Criteria Decision Making - MCDM)**. Mỗi kỹ thuật viên $T_i$ trong bán kính phục vụ được chấm điểm phù hợp tổng hợp:

$$\text{Matching Score}(T_i) = \left( \sum_{k=1}^{4} w_k \cdot S_k(T_i) \right) \times 100$$

Trong đó:
1. **$S_1$ (Điểm Khoảng cách địa lý):**
   $$S_1 = \max\left(0, 1 - \frac{d(T_i, C)}{d_{\max}}\right)$$
   *(Với $d$ là khoảng cách tính theo PostGIS, $d_{\max} = 15\text{ km}$)*.

2. **$S_2$ (Điểm Uy tín Làm trơn Bayes & Hồ sơ Năng lực):**
   $$R_{\text{eff}}(T_i) = \frac{C \cdot m + N_i \cdot R_i}{C + N_i}, \quad S_2 = \min\left(1.0, \frac{R_{\text{eff}}(T_i)}{5.0} \times (1 + \beta_{\text{cert}})\right)$$
   *(Với $C = 10$ đánh giá chuẩn, $m = 4.5$ điểm trung bình sàn giúp thợ mới $0$ đánh giá khởi đầu công bằng ở mức $4.50$ thay vì vượt mặt thợ kỳ cựu; $\beta_{\text{cert}} \in [0, 0.15]$ là hệ số cộng điểm chứng chỉ hành nghề & thẻ an toàn điện đã xác thực)*.

3. **$S_3$ (Điểm Tỷ lệ nhận việc):**
   $$S_3 = \frac{\text{AcceptanceRate}(T_i)}{100\%}$$

4. **$S_4$ (Điểm Tình trạng sẵn sàng / Rảnh):**
   $$S_4 = \begin{cases} 1.0 & \text{nếu thợ bật trạng thái sẵn sàng (Available)} \\ 0.0 & \text{nếu thợ đang bận hoặc tắt nhận đơn} \end{cases}$$

5. **Ràng buộc trọng số (Weight Constraint):**
   $$\sum_{k=1}^{4} w_k = w_1 + w_2 + w_3 + w_4 = 1.0 \quad (100\%)$$

---

## 5. MÔ HÌNH VÒNG ĐỜI ĐƠN HÀNG (ORDER STATE MACHINE)

Đơn hàng chuyển dịch trạng thái nghiêm ngặt theo luồng thời gian thực:

```mermaid
stateDiagram-v2
    [*] --> Pending: Khách hàng tạo yêu cầu (Auto Matching)
    Pending --> Accepted: Thợ chấp nhận đơn
    Pending --> Cancelled: Khách hủy đơn
    Accepted --> InProgress: Thợ bấm "Bắt đầu thực hiện"
    InProgress --> Completed: Thợ bấm "Báo hoàn thành" (Kèm hóa đơn quyết toán)
    Completed --> Finished: Khách bấm "Nghiệm thu & Đánh giá" (Kích hoạt BH 30 ngày)
    Completed --> InDispute: Khách gửi khiếu nại (Admin can thiệp)
    InDispute --> Finished: Admin phân xử xong
    Finished --> [*]
    Cancelled --> [*]
```

---

## 6. PHÂN QUYỀN TRUY CẬP (ROLE-BASED ACCESS CONTROL - RBAC)

Hệ thống phân chia 4 vai trò rõ rệt:

1. **Khách hàng (Customer):**
   - Đăng yêu cầu sự cố (chọn vị trí, mô tả, xem khoảng giá tham khảo).
   - Xem danh sách thợ đề xuất xếp theo Matching Score.
   - Nhắn tin Chat trực tiếp với thợ được chỉ định.
   - Nghiệm thu, thanh toán, chấm điểm 1–5 sao và kích hoạt mã bảo hành điện tử 30 ngày.

2. **Thợ sửa chữa (Technician):**
   - Đăng ký hồ sơ năng lực, bằng cấp nghề, khu vực hoạt động (Chờ Admin duyệt).
   - Gạt nút chuyển đổi trạng thái: **Đang rảnh (Nhận việc)** $\leftrightarrow$ **Tạm nghỉ**.
   - Tiếp nhận/Từ chối đơn đề xuất trong vòng 3 phút.
   - Cập nhật tiến độ thi công (*Đã đến nơi $\rightarrow$ Bắt đầu sửa $\rightarrow$ Báo hoàn thành*).

3. **Quản trị viên (Admin):**
   - Theo dõi KPI nền tảng (sản lượng đơn, tỷ lệ matching thành công 97.5%, thời gian phản hồi).
   - Thẩm định và Phê duyệt/Từ chối hồ sơ thợ đăng ký mới kèm lý do.
   - CRUD danh mục dịch vụ và cấu hình biên độ giá niêm yết.
   - Điều chỉnh thanh trượt trọng số matching ($w_1, w_2, w_3, w_4$) cho từng ngành.
   - Xử lý khiếu nại tranh chấp và kiểm duyệt/ẩn đánh giá xấu, tiêu cực.

4. **Khách vãng lai (Guest):**
   - Tra cứu danh mục, xem bảng giá niêm yết công khai và danh sách kỹ thuật viên uy tín tại TP. Đà Nẵng.

---

## 7. CƠ CHẾ BẢO MẬT & TOÀN VẸN DỮ LIỆU

1. **Bảo mật xác thực:**
   - Mật khẩu được băm (hash) bằng thuật toán **PBKDF2 với SHA256** phía Django.
   - Token xác thực JWT có thời hạn ngắn (`access_token` 1 giờ, `refresh_token` 7 ngày).
2. **Bảo mật API:**
   - CORS Middleware chỉ chấp nhận các domain được cấp phép.
   - Phân quyền theo tầng (Permission Classes): `IsAuthenticated`, `IsAdminUser`, `IsTechnicianApproved`.
3. **Chống gian lận đánh giá (Review Integrity):**
   - Khách hàng chỉ được phép chấm điểm khi đơn hàng đã đạt trạng thái `completed`.
   - Mỗi đơn hàng chỉ tương ứng duy nhất một đánh giá.
   - Quản trị viên có công cụ ẩn hoặc xóa các bình luận chứa từ khóa kích động, spam hoặc dìm uy tín thợ.
