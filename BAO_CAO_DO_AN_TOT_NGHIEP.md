# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP
## ĐỀ TÀI: XÂY DỰNG HỆ THỐNG WEBSITE KẾT NỐI DỊCH VỤ TẠI NHÀ (RADIX REPAIR PLATFORM)

---

## MỤC LỤC
- **DANH MỤC HÌNH ẢNH**
- **DANH MỤC BẢNG BIỂU**
- **DANH MỤC TỪ VIẾT TẮT**
- **CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI**
  - 1.1. Giới thiệu
  - 1.2. Mục tiêu đề tài
    - 1.2.1. Mục tiêu tổng quát
    - 1.2.2. Mục tiêu cụ thể
  - 1.3. Phạm vi đề tài
  - 1.4. Phương pháp thực hiện
  - 1.5. Kế hoạch thực hiện
- **CHƯƠNG 2: PHÂN TÍCH YÊU CẦU**
  - 2.1. Khảo sát hiện trạng
  - 2.2. Yêu cầu chức năng
    - 2.2.1. Chức năng của Quản trị viên (Admin)
    - 2.2.2. Chức năng của Khách hàng
    - 2.2.3. Chức năng của Thợ sửa chữa
  - 2.3. Yêu cầu phi chức năng
  - 2.4. Product Backlog
  - 2.5. Use Case Diagram
  - 2.6. Đặc tả Use Case
    - 2.6.1. Use Case: Đăng nhập (UC01)
    - 2.6.2. Use Case: Đăng ký và Duyệt hồ sơ chuyên môn thợ (UC02)
    - 2.6.3. Use Case: Đăng yêu cầu sửa chữa và Ghép cặp đề xuất thợ (UC03)
    - 2.6.4. Use Case: Đặt lịch và Chat trực tiếp với thợ (UC04)
    - 2.6.5. Use Case: Tiếp nhận và Cập nhật tiến độ đơn hàng (UC05)
    - 2.6.6. Use Case: Đánh giá thợ và Tính điểm uy tín suy giảm theo thời gian (UC06)
    - 2.6.7. Use Case: Cấu hình trọng số thuật toán ghép cặp (UC07)
- **CHƯƠNG 3: THIẾT KẾ HỆ THỐNG**
  - 3.1. Kiến trúc hệ thống
  - 3.2. Technology Stack
  - 3.3. Thiết kế Database (ERD)
  - 3.4. Mô tả các bảng dữ liệu
    - 3.4.1. Bảng `users_user` (Tài khoản người dùng)
    - 3.4.2. Bảng `users_customerprofile` (Hồ sơ khách hàng)
    - 3.4.3. Bảng `users_technicianprofile` (Hồ sơ chuyên môn thợ)
    - 3.4.4. Bảng `orders_servicecategory` (Danh mục dịch vụ & khung giá)
    - 3.4.5. Bảng `orders_repairorder` (Đơn hàng sửa chữa)
    - 3.4.6. Bảng `orders_ordermessage` (Tin nhắn trao đổi đơn hàng)
    - 3.4.7. Bảng `matching_algorithmweightconfig` (Cấu hình trọng số MCDM)
    - 3.4.8. Bảng `reputation_review` (Đánh giá dịch vụ)
    - 3.4.9. Bảng `reputation_dispute` (Khiếu nại & tranh chấp)
  - 3.5. Thiết kế API
  - 3.6. Giao diện hệ thống
    - 3.6.1. Màn hình Trang chủ & Điều phối nhanh
    - 3.6.2. Màn hình Đăng nhập & Phân quyền Demo
    - 3.6.3. Màn hình Đăng yêu cầu, Bản đồ PostGIS & Radar Ghép thợ tự động
    - 3.6.4. Màn hình Theo dõi đơn hàng, Chat trực tiếp & Nghiệm thu
    - 3.6.5. Màn hình Dashboard Thợ & Hồ sơ pháp lý 3 tầng
    - 3.6.6. Màn hình Quản trị viên (Admin Dashboard SaaS & Cấu hình trọng số)
  - 3.7. Sơ đồ tuần tự (Sequence Diagrams)
    - 3.7.1. Sequence Diagram: Đăng nhập & Cấp phát JWT
    - 3.7.2. Sequence Diagram: Đăng yêu cầu & Ghép cặp thợ đa tiêu chí (PostGIS + MCDM)
    - 3.7.3. Sequence Diagram: Vòng đời xử lý đơn hàng & Nghiệm thu bảo hành
    - 3.7.4. Sequence Diagram: Đánh giá thợ & Tính điểm uy tín suy giảm theo thời gian
- **CHƯƠNG 4: TRIỂN KHAI VÀ KIỂM THỬ**
  - 4.1. Môi trường phát triển
  - 4.2. Cấu trúc source code
  - 4.3. Hướng dẫn cài đặt
  - 4.4. Sprint Review
    - 4.4.1. Sprint 1 Review
    - 4.4.2. Sprint 2 Review
    - 4.4.3. Sprint 3 Review
    - 4.4.4. Sprint 4 Review
  - 4.5. Kiểm thử
    - 4.5.1. Kiểm thử tự động Backend (Unit & Integration Tests)
    - 4.5.2. Test Cases chức năng & giao diện
  - 4.6. Link Repository
- **CHƯƠNG 5: KẾT QUẢ VÀ DEMO**
  - 5.1. Kết quả đạt được
  - 5.2. Screenshots sản phẩm
  - 5.3. Hướng dẫn sử dụng
  - 5.4. Video Demo
- **CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN**
  - 6.1. Kết luận
  - 6.2. Hạn chế
  - 6.3. Hướng phát triển
  - 6.4. Bài học kinh nghiệm
- **TÀI LIỆU THAM KHẢO**
- **PHỤ LỤC**
  - A. Product Backlog đầy đủ
  - B. Sprint Backlog các Sprint
  - C. API Documentation chi tiết
  - D. Test Cases chi tiết

---

## DANH MỤC HÌNH ẢNH
| STT | Tên hình | Mục tham chiếu |
| :--- | :--- | :--- |
| Hình 2.1 | Sơ đồ Use Case tổng quát của hệ thống | Mục 2.5 |
| Hình 3.1 | Sơ đồ kiến trúc tổng thể hệ thống Client - Server (React + DRF + PostGIS) | Mục 3.1 |
| Hình 3.2 | Sơ đồ thực thể quan hệ (ERD) cơ sở dữ liệu hệ thống | Mục 3.3 |
| Hình 3.3 | Giao diện Trang chủ & Thanh điều phối dịch vụ nhanh | Mục 3.6.1 |
| Hình 3.4 | Giao diện Đăng nhập & Điền nhanh tài khoản phân quyền | Mục 3.6.2 |
| Hình 3.5 | Giao diện Đăng yêu cầu, Bản đồ tọa độ Đà Nẵng & Radar ghép thợ tự động | Mục 3.6.3 |
| Hình 3.6 | Giao diện Theo dõi tiến độ đơn hàng 5 bước & Chat trực tiếp | Mục 3.6.4 |
| Hình 3.7 | Giao diện Bàn làm việc Thợ & Hồ sơ thẩm định pháp lý 3 tầng | Mục 3.6.5 |
| Hình 3.8 | Giao diện Bảng điều khiển Quản trị (Admin Dashboard) & Trọng số MCDM | Mục 3.6.6 |
| Hình 3.9 | Sơ đồ tuần tự chức năng Đăng nhập & Xác thực JWT | Mục 3.7.1 |
| Hình 3.10 | Sơ đồ tuần tự chức năng Ghép cặp đề xuất thợ (PostGIS + MCDM) | Mục 3.7.2 |
| Hình 3.11 | Sơ đồ tuần tự quy trình Tiếp nhận, Thi công & Nghiệm thu đơn hàng | Mục 3.7.3 |
| Hình 3.12 | Sơ đồ tuần tự chức năng Đánh giá & Tính điểm uy tín suy giảm theo thời gian | Mục 3.7.4 |

---

## DANH MỤC BẢNG BIỂU
| STT | Tên bảng | Mục tham chiếu |
| :--- | :--- | :--- |
| Bảng 1.1 | Kế hoạch thực hiện đồ án trong 15 tuần | Mục 1.5 |
| Bảng 2.1 | Yêu cầu phi chức năng của hệ thống | Mục 2.3 |
| Bảng 2.2 | Product Backlog (trích các User Story trọng tâm) | Mục 2.4 |
| Bảng 2.3 | Đặc tả Use Case Đăng nhập (UC01) | Mục 2.6.1 |
| Bảng 2.4 | Đặc tả Use Case Đăng ký và Duyệt hồ sơ chuyên môn thợ (UC02) | Mục 2.6.2 |
| Bảng 2.5 | Đặc tả Use Case Đăng yêu cầu sửa chữa và Ghép cặp đề xuất thợ (UC03) | Mục 2.6.3 |
| Bảng 2.6 | Đặc tả Use Case Đặt lịch và Chat trực tiếp với thợ (UC04) | Mục 2.6.4 |
| Bảng 2.7 | Đặc tả Use Case Tiếp nhận và Cập nhật tiến độ đơn hàng (UC05) | Mục 2.6.5 |
| Bảng 2.8 | Đặc tả Use Case Đánh giá thợ và Tính điểm uy tín (UC06) | Mục 2.6.6 |
| Bảng 2.9 | Đặc tả Use Case Cấu hình trọng số thuật toán ghép cặp (UC07) | Mục 2.6.7 |
| Bảng 3.1 | Ngăn xếp công nghệ (Technology Stack) | Mục 3.2 |
| Bảng 3.2 – 3.10 | Đặc tả chi tiết 9 bảng dữ liệu trong PostgreSQL/PostGIS | Mục 3.4 |
| Bảng 3.11 | Danh sách các API Endpoints chính của hệ thống | Mục 3.5 |
| Bảng 4.1 | Môi trường phát triển và công cụ sử dụng | Mục 4.1 |
| Bảng 4.2 | Tổng hợp kết quả kiểm thử chức năng (trích) | Mục 4.5.2 |
| Bảng 5.1 | Đối chiếu kết quả thực hiện so với kế hoạch đề ra | Mục 5.1 |

---

## DANH MỤC TỪ VIẾT TẮT
| Từ viết tắt | Giải thích thuật ngữ |
| :--- | :--- |
| **API** | Application Programming Interface — Giao diện lập trình ứng dụng |
| **ATVSLĐ** | An toàn, vệ sinh lao động (theo Nghị định 44/2016/NĐ-CP) |
| **CCCD** | Căn cước công dân gắn chip |
| **CORS** | Cross-Origin Resource Sharing — Cơ chế chia sẻ tài nguyên liên nguồn |
| **CRUD** | Create, Read, Update, Delete — Bốn thao tác dữ liệu cơ bản |
| **DRF** | Django REST Framework — Bộ khung xây dựng Web API trên nền tảng Django |
| **ERD** | Entity Relationship Diagram — Sơ đồ thực thể liên kết |
| **GIS / PostGIS** | Geographic Information System — Phần mở rộng dữ liệu không gian địa lý cho PostgreSQL |
| **GMV** | Gross Merchandise Volume — Tổng giá trị giao dịch dịch vụ qua nền tảng |
| **JWT** | JSON Web Token — Chuẩn mã thông báo xác thực phi trạng thái |
| **MCDM** | Multi-Criteria Decision Making — Mô hình ra quyết định đa tiêu chí |
| **RBAC** | Role-Based Access Control — Cơ chế kiểm soát truy cập dựa trên vai trò |
| **SPA** | Single Page Application — Ứng dụng web trang đơn |
| **SSE** | Server-Sent Events — Cơ chế đẩy sự kiện một chiều theo thời gian thực từ máy chủ |
| **UI/UX** | User Interface / User Experience — Giao diện và trải nghiệm người dùng |

---

# CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

## 1.1. Giới thiệu
Trong bối cảnh đô thị hóa nhanh tại các thành phố lớn của Việt Nam như TP. Đà Nẵng, mật độ thiết bị kỹ thuật trong mỗi hộ gia đình (hệ thống điện âm tường, máy điều hòa nhiệt độ Inverter, máy bơm tăng áp, bình nóng lạnh, khóa điện tử, hệ thống cấp thoát nước) ngày càng dày đặc. Khi xảy ra sự cố hư hỏng đột xuất, nhu cầu tìm kiếm thợ kỹ thuật có tay nghề đến tận nhà xử lý nhanh, minh bạch chi phí và đảm bảo an toàn nhân thân trở thành nhu cầu thiết yếu hằng ngày.

Tuy nhiên, phương thức tìm thợ truyền thống thông qua lời giới thiệu truyền miệng, tờ rơi dán tường hoặc các hội nhóm mạng xã hội bộc lộ nhiều rủi ro: khách hàng không nắm được khung giá chuẩn trước khi sửa dẫn đến tình trạng "hét giá", không kiểm chứng được lý lịch pháp lý hay thẻ an toàn điện của người thợ bước vào nhà mình, và mất nhiều thời gian gọi điện hỏi từng nơi. Ngược lại, nhiều kỹ thuật viên lành nghề lại thiếu kênh tiếp cận khách hàng ổn định quanh khu vực cư trú.

Xuất phát từ thực tiễn đó, đề tài **"Xây dựng hệ thống website kết nối dịch vụ tại nhà (RADIX Repair Platform)"** được thực hiện nhằm xây dựng một sàn điều phối dịch vụ sửa chữa dân dụng trực tuyến minh bạch, kết hợp truy vấn không gian địa lý **PostGIS** với **thuật toán ghép cặp đa tiêu chí có trọng số (MCDM)** và **mô hình tính điểm uy tín suy giảm theo thời gian (Exponential Time Decay)**.

## 1.2. Mục tiêu đề tài

### 1.2.1. Mục tiêu tổng quát
Xây dựng hoàn chỉnh hệ thống website kết nối dịch vụ sửa chữa tại nhà hoạt động theo mô hình nền tảng hai chiều (Two-sided Marketplace) kết nối **Khách hàng** – **Thợ sửa chữa** – **Quản trị viên**, tự động hóa khâu đề xuất và điều phối kỹ thuật viên tối ưu theo vị trí địa lý, năng lực chuyên môn và độ uy tín thực tế.

### 1.2.2. Mục tiêu cụ thể
- Phân tích và thiết kế hệ thống theo kiến trúc **Client – Server phân tách (Decoupled Architecture)** gồm Frontend SPA (**React 19 + Tailwind CSS**) và Backend RESTful API (**Django REST Framework + PostgreSQL/PostGIS**).
- Xây dựng đầy đủ 5 module miền nghiệp vụ độc lập: `users` (tài khoản & thẩm định hồ sơ pháp lý 3 tầng), `pricing` (danh mục & khung giá tham khảo niêm yết), `orders` (vòng đời đơn hàng 5 bước, hủy đơn có lý do, kê khai vật tư vượt trần, chat trực tiếp & bảo hành điện tử 30 ngày), `matching` (lọc cứng PostGIS + chấm điểm đa tiêu chí $w_1..w_4$ & điều phối tự động 1 chạm kiểu Grab), và `reputation` (đánh giá sao, làm trơn Bayes & suy giảm uy tín theo thời gian, xử lý khiếu nại).
- Đảm bảo an toàn bảo mật với mã hóa mật khẩu một chiều, xác thực phi trạng thái bằng **JWT (Access/Refresh Token)** và kiểm soát phân quyền chặt chẽ theo vai trò (**RBAC**).
- Đạt hiệu năng truy vấn và xếp hạng thuật toán ghép cặp dưới **3 giây**, giao diện tương thích đa thiết bị (Desktop `1440px`, Tablet `1024px`, Mobile `390px`) và kiểm chứng bằng bộ Unit/Integration Tests tự động.

## 1.3. Phạm vi đề tài
- **Phạm vi triển khai thử nghiệm:** Địa bàn **TP. Đà Nẵng** (bao phủ 7 quận/huyện: Hải Châu, Thanh Khê, Sơn Trà, Ngũ Hành Sơn, Liên Chiểu, Cẩm Lệ, Hòa Vang) với 6 nhóm dịch vụ cốt lõi: *Sửa điện dân dụng*, *Sửa ống nước & Bơm*, *Điện lạnh & Điều hòa*, *Thiết bị gia dụng lớn*, *Khóa cửa & Bản lề kính*, *Chống thấm dột & Nứt trần*.
- **Đối tượng sử dụng:**
  1. **Khách hàng (Customer):** Đăng yêu cầu, xem giá tham khảo, gọi thợ tự động hoặc tự chọn thợ đề xuất, lưu thợ yêu thích, chat trực tiếp, nghiệm thu, hủy đơn có nêu lý do, gửi khiếu nại và đánh giá sao.
  2. **Thợ sửa chữa (Technician):** Khai báo chuyên môn & nộp hồ sơ pháp lý 3 tầng (CCCD, Lý lịch tư pháp, Thẻ an toàn điện Nhóm 3, Văn bằng nghề), bật/tắt trạng thái rảnh, nhận/từ chối đơn, cập nhật tiến độ thi công, kê khai chi phí thực tế và theo dõi thu nhập.
  3. **Quản trị viên (Admin):** Thẩm định & đối chiếu giấy tờ gốc của thợ, quản lý tài khoản & bảng giá danh mục, cấu hình bộ trọng số $w_1..w_4$, phân xử khiếu nại, kiểm duyệt đánh giá vi phạm và giám sát biểu đồ KPI toàn sàn.
  4. **Khách vãng lai (Guest):** Tra cứu công khai danh mục dịch vụ, khung giá tham khảo và danh bạ thợ tiêu biểu (yêu cầu đăng nhập khi thực hiện đặt đơn).
- **Giới hạn đề tài:**
  - Hệ thống tập trung trên nền tảng **Web Application đa thiết bị (Responsive Web)**; chưa phát hành gói cài đặt riêng trên App Store / Google Play.
  - Bước thanh toán hiện ghi nhận đối soát chi phí nghiệm thu trực tiếp và kích hoạt mã bảo hành điện tử; chưa kết nối cổng trừ tiền thẻ ngân hàng tự động.

## 1.4. Phương pháp thực hiện
Đồ án được triển khai theo quy trình phát triển phần mềm linh hoạt **Agile/Scrum**:
- Chia lộ trình phát triển thành **4 Sprint** (mỗi Sprint kéo dài 2–3 tuần), bám sát danh mục User Stories trong Product Backlog.
- Áp dụng thiết kế hướng miền (**Domain-Driven Modular Design**) tách biệt hoàn toàn logic tính toán toán học (`matching/services.py`, `reputation/services.py`) khỏi tầng giao tiếp HTTP để dễ dàng kiểm thử đơn vị (Unit Testing).
- Kết hợp phương pháp nghiên cứu đối chuẩn UX (**Benchmarking** từ TaskRabbit, Thumbtack, bTaskee) để tối ưu hóa luồng chuyển đổi đặt dịch vụ và minh bạch hóa thông tin tín nhiệm thợ.
- Quản lý mã nguồn phân tán với **Git**, kiểm thử tự động bằng `Django TestCase / APITestCase` và kiểm thử giao diện đa khung nhìn trên trình duyệt thực.

## 1.5. Kế hoạch thực hiện
| Tuần | Giai đoạn | Nội dung thực hiện chính | Sản phẩm bàn giao |
| :--- | :--- | :--- | :--- |
| **1 – 3** | Khởi động & Phân tích | Khảo sát hiện trạng dịch vụ sửa chữa tại nhà, xác định bài toán MCDM, đặc tả Use Case (UC01–UC07) và thiết kế lược đồ CSDL không gian PostGIS | Tài liệu đặc tả yêu cầu (SRS), Sơ đồ Use Case, ERD |
| **4 – 6** | **Sprint 1** | Khởi tạo dự án Django 6 + React 19 (Vite), xây dựng xác thực JWT, phân quyền RBAC, đăng ký/duyệt hồ sơ pháp lý thợ và CRUD danh mục giá | Bản Demo Sprint 1 (Module `users`, `pricing`) |
| **7 – 9** | **Sprint 2** | Cài đặt thuật toán lọc cứng PostGIS + chấm điểm MCDM ($w_1..w_4$), bản đồ tọa độ Đà Nẵng, chế độ gọi thợ tự động kiểu Grab và bật/tắt độ rảnh thợ | Bản Demo Sprint 2 (Module `matching`, đặt đơn) |
| **10 – 12** | **Sprint 3** | Xây dựng máy trạng thái đơn hàng 5 bước, Chat trực tiếp 2 chiều, hủy đơn kèm lý do, nghiệm thu bảo hành 30 ngày và tính điểm uy tín suy giảm theo thời gian | Bản Demo Sprint 3 (Module `orders`, `reputation`) |
| **13 – 14** | **Sprint 4** | Thiết kế Admin Dashboard SaaS, bảng trượt cấu hình trọng số $w_1..w_4$, xử lý tranh chấp, kiểm duyệt đánh giá, trợ lý AI Chatbot & kiểm thử toàn diện | Hệ thống tích hợp hoàn chỉnh, Pass 100% Unit Tests |
| **15** | Tổng kết & Bảo vệ | Rà soát tối ưu hiệu năng, hoàn thiện cuốn Báo cáo Đồ án tốt nghiệp, quay video kịch bản demo và chuẩn bị slide bảo vệ trước Hội đồng | Báo cáo cuối kỳ & Bộ mã nguồn đóng gói |

*Bảng 1.1. Kế hoạch thực hiện đồ án trong 15 tuần*

---

# CHƯƠNG 2: PHÂN TÍCH YÊU CẦU

## 2.1. Khảo sát hiện trạng
Hiện nay, nhu cầu sửa chữa các thiết bị gia dụng (điện, nước, điều hòa...) tại các hộ gia đình ngày càng tăng, song cách tiếp cận dịch vụ sửa chữa vẫn còn nhiều hạn chế. Người dùng chủ yếu tìm thợ sửa chữa qua mạng xã hội, hội nhóm hoặc quen biết cá nhân, dẫn đến các khó khăn sau:
- **Thiếu minh bạch về giá cả:** Khách hàng không biết trước mức giá hợp lý cho từng loại sự cố, dễ bị báo giá tùy tiện.
- **Không có cơ chế đánh giá uy tín:** Không có căn cứ khách quan và hồ sơ thẩm định pháp lý để biết thợ nào đáng tin cậy trước khi thuê vào nhà.
- **Mất nhiều thời gian tìm kiếm:** Phải hỏi han, so sánh nhiều nguồn mới tìm được thợ phù hợp gần khu vực sinh sống.
- **Về phía thợ sửa chữa:** Gặp khó khăn trong việc tiếp cận khách hàng tiềm năng một cách hệ thống, phụ thuộc vào các mối quan hệ quen biết hoặc quảng cáo tự phát.

Khảo sát các nền tảng tương tự đang hoạt động (*TaskRabbit* ở Mỹ; *bTaskee*, *FixME*, *"8 Giờ"*, *"Gọi Thợ Sửa Chữa Vặt"* tại Việt Nam) cho thấy phần lớn chỉ dừng ở mức liệt kê thông tin thợ hoặc phân bổ đơn hàng theo cơ chế đơn giản, chưa công khai áp dụng thuật toán ghép cặp (*matching*) đa tiêu chí có trọng số tùy biến theo đặc thù từng ngành sửa chữa giữa khách hàng và kỹ thuật viên.

Do đó, việc xây dựng hệ thống website kết nối dịch vụ tại nhà, ứng dụng thuật toán ghép cặp thông minh kết hợp lọc cứng điều kiện nhận việc với chấm điểm đa tiêu chí (**khoảng cách địa lý, điểm uy tín suy giảm theo thời gian, tỷ lệ nhận việc và mức độ sẵn sàng hiện tại của thợ**), là cần thiết nhằm giải quyết các bất cập nêu trên.

## 2.2. Yêu cầu chức năng
Hệ thống có ba nhóm actor chính đã xác thực: **Khách hàng (Customer)**, **Thợ sửa chữa (Technician)** và **Quản trị viên (Admin)** *(cùng nhóm Khách vãng lai chỉ tra cứu thông tin công khai)*. Chức năng cụ thể của từng actor được liệt kê như sau:

### 2.2.1. Chức năng của Quản trị viên (Admin)
- Duyệt hồ sơ đăng ký của thợ sửa chữa: đối chiếu giấy tờ pháp lý gốc (*CCCD gắn chip, Lý lịch tư pháp số 1, Thẻ an toàn điện Nhóm 3 còn hạn 24 tháng, Văn bằng nghề*), phê duyệt hoặc từ chối kèm lý do cụ thể.
- Quản lý người dùng: xem danh sách, lọc theo vai trò và khóa/mở khóa tài khoản khách hàng hoặc thợ vi phạm quy chế.
- Quản lý danh mục dịch vụ & bảng giá niêm yết (thêm/sửa/xóa loại dịch vụ: điện, nước, điều hòa, gia dụng, khóa cửa, chống thấm...).
- Cấu hình trọng số thuật toán ghép cặp ($w_1$: khoảng cách địa lý, $w_2$: điểm uy tín, $w_3$: tỷ lệ nhận việc, $w_4$: mức độ sẵn sàng/tải công việc hiện tại) theo từng loại dịch vụ với ràng buộc chuẩn hóa tổng bằng $1.0$.
- Quản lý đơn hàng và phân xử tranh chấp/khiếu nại giữa khách hàng và thợ.
- Kiểm duyệt đánh giá (ẩn/hiện hoặc xóa vĩnh viễn đánh giá vi phạm tiêu chuẩn cộng đồng, tự động kích hoạt tính lại điểm uy tín thợ).
- Xem báo cáo, thống kê trực quan (tổng doanh thu GMV, sản lượng đơn theo tháng, tỷ trọng kênh đặt thợ, bảng xếp hạng kỹ thuật viên tiêu biểu và trạng thái trạm thợ theo thời gian thực).

### 2.2.2. Chức năng của Khách hàng
- Đăng ký tài khoản phân vai trò, đăng nhập JWT, đổi mật khẩu và quản lý hồ sơ cá nhân.
- Đăng yêu cầu sửa chữa (chọn loại dịch vụ, mô tả sự cố, định vị GPS hoặc chọn địa chỉ trên bản đồ tọa độ Đà Nẵng) và xem trước khoảng giá tham khảo niêm yết.
- Sử dụng chế độ **Gọi thợ tự động 1 chạm (Auto-Dispatch kiểu Grab)** hoặc tự xem danh sách thợ đề xuất xếp hạng theo điểm Matching kèm huy hiệu pháp lý và điểm uy tín.
- Tìm kiếm thợ trực tiếp theo tên, lọc theo quận/chuyên môn và lưu danh sách **Thợ yêu thích** để đặt lại nhanh.
- Đặt lịch, mở khung **Chat trực tiếp** (kèm gửi ảnh hiện trường) với thợ để xác nhận chi tiết công việc.
- Theo dõi tiến độ đơn hàng 5 bước theo thời gian thực; hủy đơn hàng (trước khi thợ thi công) có bắt buộc nêu lý do.
- Nghiệm thu hoàn tất công việc (kích hoạt phiếu bảo hành điện tử 30 ngày), chấm điểm 1–5 sao hoặc gửi báo cáo khiếu nại lên Admin khi có sự cố phát sinh.

### 2.2.3. Chức năng của Thợ sửa chữa
- Đăng ký, đăng nhập, đổi mật khẩu; khai báo hồ sơ chuyên môn, quận phụ trách và đính kèm bộ giấy tờ thẩm định pháp lý 3 tầng (chờ Admin xét duyệt).
- Gạt nút cập nhật tình trạng rảnh (bật/tắt trạng thái nhận việc nhanh trên Dashboard; tự động chuyển bận khi đang thi công tại nhà khách).
- Nhận thông báo và xem chi tiết các yêu cầu sửa chữa đúng chuyên môn trong khu vực.
- Chấp nhận hoặc từ chối/bỏ qua đơn hàng được đề xuất (hệ thống tự động cập nhật tỷ lệ nhận việc).
- Chat trực tiếp với khách hàng để trao đổi vị trí, dặn dò an toàn điện/nước trước khi di chuyển tới nơi.
- Cập nhật trạng thái tiến độ đơn hàng (*Đã nhận → Đang thực hiện → Báo hoàn thành & Kê khai chi phí thực tế*; bắt buộc giải trình vật tư nếu vượt trần khung giá niêm yết).
- Xem lịch sử công việc hoàn tất/đã hủy, điểm uy tín hiện tại, tỷ lệ nhận việc và thu nhập ước tính.

## 2.3. Yêu cầu phi chức năng
| Loại yêu cầu | Mô tả chi tiết |
| :--- | :--- |
| **Hiệu năng** | Thời gian phản hồi của thuật toán lọc không gian và xếp hạng ghép cặp $< 3$ giây; hệ thống hỗ trợ tối thiểu 100 người dùng truy cập đồng thời. |
| **Bảo mật** | Mật khẩu băm một chiều an toàn (PBKDF2-SHA256 / bcrypt), xác thực phi trạng thái bằng **JWT**, phân quyền theo vai trò (**RBAC**) chặn nghiêm ngặt khách vãng lai tạo đơn hoặc truy cập trang nội bộ. |
| **Khả dụng** | Thời gian hoạt động (uptime) tối thiểu 99%; giao diện **Responsive** hiển thị chuẩn không tràn khung ngang trên Desktop (`1440px`), Tablet (`1024px`) và Mobile (`390px`). |
| **Khả năng mở rộng** | Kiến trúc Backend (**Django REST Framework**) và Frontend (**React 19**) tách biệt hoàn toàn, module hóa theo 5 domain (`users`, `orders`, `matching`, `reputation`, `pricing`), dễ dàng mở rộng tỉnh/thành hoặc tiêu chí mới. |
| **Độ chính xác vị trí** | Tọa độ địa lý khách hàng/thợ (`SRID=4326`) được lưu trữ bằng `PointField` và truy vấn khoảng cách cầu qua **PostgreSQL/PostGIS**, đảm bảo lọc chính xác trong bán kính $R_{\max} = 15\text{ km}$. |
| **Khả năng kiểm thử** | Module thuật toán ghép cặp (`matching/services.py`) và module tính điểm uy tín (`reputation/services.py`) tách biệt khỏi tầng View, cho phép kiểm thử đơn vị (Unit Test) độc lập 100%. |

*Bảng 2.1. Yêu cầu phi chức năng*

## 2.4. Product Backlog
Danh sách các User Story trọng tâm được sắp xếp theo độ ưu tiên và hoàn thiện qua 4 Sprint phát triển:

| ID | User Story | Priority | Points | Sprint | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **US01** | Là khách hàng, tôi muốn đăng ký tài khoản để sử dụng hệ thống | Must | 3 | 1 | Done |
| **US02** | Là người dùng, tôi muốn đăng nhập để truy cập tài khoản theo vai trò | Must | 2 | 1 | Done |
| **US03** | Là thợ sửa chữa, tôi muốn đăng ký hồ sơ chuyên môn & giấy tờ pháp lý để được xét duyệt | Must | 5 | 1 | Done |
| **US04** | Là admin, tôi muốn đối chiếu giấy tờ và duyệt/từ chối hồ sơ thợ để đảm bảo chất lượng | Must | 3 | 1 | Done |
| **US05** | Là khách hàng, tôi muốn đăng yêu cầu sửa chữa hoặc gọi thợ tự động 1 chạm | Must | 5 | 2 | Done |
| **US06** | Là hệ thống, tôi muốn ghép cặp khách hàng với thợ theo thuật toán đa tiêu chí (PostGIS + MCDM) | Must | 8 | 2 | Done |
| **US07** | Là thợ sửa chữa, tôi muốn bật/tắt tình trạng rảnh để kiểm soát việc nhận đơn | Must | 3 | 2 | Done |
| **US08** | Là thợ sửa chữa, tôi muốn chấp nhận hoặc từ chối đơn hàng được đề xuất | Must | 3 | 2 | Done |
| **US09** | Là khách hàng và thợ, tôi muốn chat trực tiếp với nhau để xác nhận chi tiết công việc | Should | 5 | 3 | Done |
| **US10** | Là khách hàng, tôi muốn nghiệm thu, hủy đơn có lý do hoặc đánh giá thợ sau khi hoàn tất | Must | 3 | 3 | Done |
| **US11** | Là hệ thống, tôi muốn tính điểm uy tín của thợ có suy giảm theo thời gian & làm trơn Bayes | Must | 8 | 3 | Done |
| **US12** | Là khách hàng, tôi muốn xem khoảng giá tham khảo niêm yết trước khi đặt đơn | Should | 5 | 4 | Done |
| **US13** | Là admin, tôi muốn cấu hình trọng số thuật toán ghép cặp ($w_1..w_4$) theo loại dịch vụ | Should | 5 | 4 | Done |
| **US14** | Là admin, tôi muốn xử lý khiếu nại/tranh chấp và kiểm duyệt đánh giá gian lận | Should | 5 | 4 | Done |

*Bảng 2.2. Product Backlog (trích — danh sách đầy đủ xem tại Phụ lục A)*

## 2.5. Use Case Diagram
Sơ đồ dưới đây mô hình hóa tổng thể các tác nhân và các ca sử dụng chính trong hệ thống kết nối dịch vụ sửa chữa tại nhà:

```mermaid
flowchart LR
    Client["👤 Khách hàng (Customer)"]
    Worker["🔧 Thợ sửa chữa (Technician)"]
    Admin["🛡️ Quản trị viên (Admin)"]

    subgraph System["HỆ THỐNG WEBSITE KẾT NỐI DỊCH VỤ TẠI NHÀ (RADIX)"]
        UC01(["UC01: Đăng ký / Đăng nhập / Quản lý hồ sơ"])
        UC02_W(["UC02a: Đăng ký hồ sơ chuyên môn & Pháp lý"])
        UC02_A(["UC02b: Thẩm định & Duyệt hồ sơ thợ"])
        UC03(["UC03: Đăng yêu cầu & Xem giá tham khảo"])
        UC_Match(["Module Ghép cặp & Đề xuất (PostGIS + MCDM)"])
        UC04(["UC04: Đặt lịch / Ghép tự động & Chat trực tiếp"])
        UC_Track(["Theo dõi tiến độ / Hủy đơn có lý do"])
        UC06(["UC06: Nghiệm thu, Đánh giá & Tính điểm uy tín"])
        UC_Avail(["Cập nhật tình trạng rảnh"])
        UC05(["UC05: Nhận / Từ chối đơn & Cập nhật tiến độ"])
        UC_StatW(["Xem lịch sử, điểm uy tín & thu nhập"])
        UC_UserSvc(["Quản lý Người dùng & Bảng giá dịch vụ"])
        UC07(["UC07: Cấu hình trọng số ghép cặp w1..w4"])
        UC_Disp(["Xử lý tranh chấp & Kiểm duyệt đánh giá"])
        UC_Report(["Xem Dashboard báo cáo, thống kê"])
    end

    Client --> UC01
    Client --> UC03
    Client --> UC04
    Client --> UC_Track
    UC03 -.->|"<<include>>"| UC_Match
    UC04 -.->|"<<extend>>"| UC_Match
    UC_Track -.->|"<<extend>>"| UC06

    Worker --> UC01
    Worker --> UC02_W
    Worker --> UC_Avail
    Worker --> UC05
    Worker --> UC04
    Worker --> UC_StatW

    Admin --> UC01
    Admin --> UC02_A
    Admin --> UC_UserSvc
    Admin --> UC07
    Admin --> UC_Disp
    Admin --> UC_Report
```

*Hình 2.1. Sơ đồ Use Case tổng quát của hệ thống*

## 2.6. Đặc tả Use Case
Phần này trình bày đặc tả chi tiết 7 Use Case cốt lõi của hệ thống: **UC01** đến **UC07**.

### 2.6.1. Use Case: Đăng nhập (UC01)
| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Tên Use Case** | UC01 – Đăng nhập |
| **Actor** | Khách hàng, Thợ sửa chữa, Quản trị viên (Admin) |
| **Mô tả** | Cho phép người dùng xác thực thông tin tài khoản để truy cập vào hệ thống theo đúng phân quyền vai trò (RBAC). |
| **Tiền điều kiện** | Người dùng đã có tài khoản hợp lệ trong hệ thống và tài khoản đang ở trạng thái hoạt động (`is_active = True`). |
| **Luồng chính** | 1. Người dùng chọn chức năng Đăng nhập và nhập tên đăng nhập/email cùng mật khẩu.<br>2. Hệ thống kiểm tra định dạng dữ liệu và đối chiếu mật khẩu băm mật mã học trong cơ sở dữ liệu.<br>3. Hệ thống khởi tạo cặp mã xác thực JWT (`access_token` và `refresh_token`) đồng thời truy xuất vai trò người dùng (`role`).<br>4. Hệ thống đăng nhập thành công và điều hướng người dùng tới giao diện tương ứng với vai trò (`/matching`, `/worker/dashboard`, hoặc `/admin/dashboard`). |
| **Luồng ngoại lệ** | **2a.** Tài khoản không tồn tại hoặc mật khẩu không chính xác: Hệ thống hiển thị thông báo lỗi *"Tài khoản hoặc mật khẩu không chính xác"* và yêu cầu nhập lại.<br>**2b.** Tài khoản đang bị khóa do vi phạm (`status = locked` / `is_active = False`): Hệ thống từ chối cấp token và hiển thị thông báo tài khoản đã bị Quản trị viên tạm khóa. |
| **Hậu điều kiện** | Người dùng đăng nhập thành công, phiên làm việc JWT được thiết lập và các route nội bộ được mở khóa đúng phân quyền. |

*Bảng 2.3. Đặc tả Use Case Đăng nhập (UC01)*

### 2.6.2. Use Case: Đăng ký và Duyệt hồ sơ chuyên môn thợ (UC02)
| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Tên Use Case** | UC02 – Đăng ký và Duyệt hồ sơ chuyên môn thợ |
| **Actor** | Thợ sửa chữa, Quản trị viên (Admin) |
| **Mô tả** | Cho phép thợ sửa chữa gửi hồ sơ năng lực chuyên môn, khu vực hoạt động và bộ giấy tờ thẩm định pháp lý 3 tầng để Admin đối chiếu xét duyệt trước khi nhận đơn. |
| **Tiền điều kiện** | Thợ sửa chữa đã đăng ký tài khoản cơ bản với vai trò `technician` và đăng nhập vào hệ thống. |
| **Luồng chính** | 1. Thợ truy cập mục *Hồ sơ chuyên môn*, chọn nhóm dịch vụ đảm nhận, quận phụ trách tại Đà Nẵng, số năm kinh nghiệm và đính kèm các giấy tờ bắt buộc (*CCCD gắn chip, Lý lịch tư pháp số 1, Thẻ An toàn điện Nhóm 3 còn hạn 24 tháng theo NĐ 44/2016/NĐ-CP, Văn bằng nghề*).<br>2. Thợ bấm *Lưu & Gửi thẩm định*; hệ thống kiểm tra tính hợp lệ, lưu hồ sơ ở trạng thái `"Chờ duyệt"` (`pending`) và đẩy cảnh báo lên chuông thông báo của Admin.<br>3. Admin mở *Bàn Thẩm định Pháp lý*, phóng to kiểm tra ảnh chụp bản gốc từng giấy tờ, tích xác thực đối chiếu và kiểm tra hạn hiệu lực thẻ an toàn.<br>4. Admin bấm *"Phê duyệt"*; hệ thống chuyển trạng thái sang `"Đã duyệt"` (`approved`) và kích hoạt quyền tham gia thuật toán ghép cặp. |
| **Luồng ngoại lệ** | **1a.** Thợ thiếu giấy tờ bắt buộc (thiếu CCCD, Lý lịch tư pháp, hoặc đăng ký ngành Điện/Điều hòa mà thiếu Thẻ An toàn điện còn hạn): Hệ thống cảnh báo chi tiết các mục còn thiếu và chặn gửi duyệt.<br>**4a.** Ảnh giấy tờ mờ, không hợp lệ hoặc thẻ quá hạn: Admin chọn *"Từ chối"* kèm lý do cụ thể; hệ thống lưu trạng thái `"Từ chối"` (`rejected`) để thợ bổ sung và gửi xét duyệt lại. |
| **Hậu điều kiện** | Hồ sơ thợ đạt trạng thái `"Đã duyệt"`, sẵn sàng bật trạng thái rảnh và được cộng hệ số năng lực chuyên môn ($\beta_{\text{cert}} \le 15\%$). |

*Bảng 2.4. Đặc tả Use Case Đăng ký và Duyệt hồ sơ chuyên môn thợ (UC02)*

### 2.6.3. Use Case: Đăng yêu cầu sửa chữa và Ghép cặp đề xuất thợ (UC03)
| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Tên Use Case** | UC03 – Đăng yêu cầu sửa chữa và Ghép cặp đề xuất thợ |
| **Actor** | Khách hàng |
| **Mô tả** | Khách hàng đăng thông tin sự cố cần sửa chữa; hệ thống tự động thực thi thuật toán ghép cặp đa tiêu chí có trọng số (hoặc điều phối tự động 1 chạm) để đề xuất kỹ thuật viên tối ưu nhất. |
| **Tiền điều kiện** | Khách hàng đã đăng nhập hệ thống (nếu dùng chế độ Gọi thợ tự động); cơ sở dữ liệu có các danh mục dịch vụ đang hoạt động. |
| **Luồng chính** | 1. Khách hàng chọn nhóm dịch vụ (Điện, Nước, Điều hòa...), mô tả sự cố và xác nhận vị trí sửa chữa (nhập địa chỉ, chọn quận trên bản đồ hoặc định vị GPS).<br>2. Hệ thống hiển thị ngay khoảng giá tham khảo niêm yết tương ứng với loại dịch vụ.<br>3. Khách hàng bấm tìm kiếm đề xuất (hoặc bấm *"Gọi thợ ngay — Tự động ghép thợ gần nhất"*).<br>4. Hệ thống gọi module *Ghép cặp & Đề xuất* (`«include»`) thực hiện **Bước 1 – Lọc cứng (Hard Filter)** qua PostgreSQL/PostGIS: giữ lại các thợ đúng chuyên môn, đã được duyệt (`approved`), tài khoản hoạt động, Thẻ an toàn điện còn hạn và khoảng cách cầu $\le R_{\max} = 15\text{ km}$.<br>5. Với tập thợ qua bước lọc cứng, hệ thống thực hiện **Bước 2 – Chấm điểm MCDM** $S = (w_1 S_{\text{dist}} + w_2 S_{\text{rep}} + w_3 S_{\text{acc}} + w_4 S_{\text{avail}}) \times 100$ trong thời gian $< 3$ giây.<br>6. Hệ thống trả về danh sách thợ xếp hạng giảm dần theo điểm $S$ trên giao diện và bản đồ tọa độ (hoặc gán tự động thợ rảnh `#1` nếu ở chế độ Auto-Dispatch). |
| **Luồng ngoại lệ** | **1a.** Khách vãng lai chưa đăng nhập bấm nút *Gọi thợ ngay*: Hệ thống chuyển hướng tới trang Đăng nhập kèm tham số `redirect` để bảo toàn thông tin vừa chọn.<br>**4a.** Không có thợ nào đang rảnh trong bán kính tìm kiếm: Hệ thống chuyển đơn sang hàng đợi ưu tiên để thợ gần nhất tiếp nhận ngay khi hoàn thành ca trước. |
| **Hậu điều kiện** | Danh sách thợ đề xuất tối ưu được hiển thị minh bạch (hoặc đơn hàng được khởi tạo thành công với kỹ thuật viên phù hợp nhất). |

*Bảng 2.5. Đặc tả Use Case Đăng yêu cầu sửa chữa và Ghép cặp đề xuất thợ (UC03)*

### 2.6.4. Use Case: Đặt lịch và Chat trực tiếp với thợ (UC04)
| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Tên Use Case** | UC04 – Đặt lịch và Chat trực tiếp với thợ |
| **Actor** | Khách hàng, Thợ sửa chữa |
| **Mô tả** | Cho phép khách hàng chọn thợ từ danh sách đề xuất (hoặc danh sách thợ yêu thích) để đặt lịch hẹn và nhắn tin trao đổi trực tiếp hai chiều. |
| **Tiền điều kiện** | Khách hàng đã đăng nhập và chọn được kỹ thuật viên phù hợp. |
| **Luồng chính** | 1. Khách hàng xem chi tiết hồ sơ năng lực, khoảng cách, huy hiệu pháp lý và điểm uy tín của thợ.<br>2. Khách hàng xác nhận đặt lịch sửa chữa (chọn *Cấp tốc 15–30 phút* hoặc *Hẹn giờ cụ thể*).<br>3. Hệ thống khởi tạo đơn hàng với mã định danh `#RDX-XXXX` và khởi tạo phòng chat riêng gắn với đơn hàng.<br>4. Khách hàng và thợ mở cửa sổ *Chat trực tiếp* để gửi tin nhắn văn bản, câu trả lời nhanh hoặc đính kèm ảnh chụp hiện trường sự cố. |
| **Luồng ngoại lệ** | **2a.** Khách hàng thay đổi nhu cầu trước khi thợ bắt đầu thi công: Khách hàng chọn *"Hủy đơn hàng"*, bắt buộc chọn/nhập lý do hủy; hệ thống chuyển đơn sang `cancelled` và thông báo lý do cho thợ. |
| **Hậu điều kiện** | Đơn hàng và kênh hội thoại trực tiếp được thiết lập, đồng bộ lịch sử tin nhắn trên cơ sở dữ liệu. |

*Bảng 2.6. Đặc tả Use Case Đặt lịch và Chat trực tiếp với thợ (UC04)*

### 2.6.5. Use Case: Tiếp nhận và Cập nhật tiến độ đơn hàng (UC05)
| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Tên Use Case** | UC05 – Tiếp nhận và Cập nhật tiến độ đơn hàng |
| **Actor** | Thợ sửa chữa, Khách hàng |
| **Mô tả** | Cho phép thợ sửa chữa chấp nhận hoặc từ chối đơn hàng mới, đồng thời cập nhật tiến độ thực hiện qua máy trạng thái 5 bước cho đến khi hoàn tất. |
| **Tiền điều kiện** | Thợ sửa chữa đã được duyệt hồ sơ và có đơn hàng thuộc đúng chuyên môn gửi tới. |
| **Luồng chính** | 1. Thợ xem chi tiết yêu cầu mới trên Dashboard (hạng mục, mô tả lỗi, địa chỉ Đà Nẵng, khung giá dự kiến).<br>2. Thợ bấm *"Chấp nhận đơn"*; đơn chuyển sang trạng thái `accepted` (*Đã nhận*).<br>3. Khi tới nhà khách bắt đầu sửa, thợ bấm *"Bắt đầu thực hiện"*; đơn chuyển sang `in_progress` và hệ thống tự động đặt `is_available = False` để tránh ghép chồng đơn cấp tốc khác.<br>4. Sửa xong, thợ bấm *"Báo hoàn thành"*, nhập chi phí nghiệm thu thực tế (`final_price`); đơn chuyển sang `completed` và hệ thống mở lại trạng thái rảnh cho thợ.<br>5. Khách hàng kiểm tra thiết bị và bấm *"Nghiệm thu"*; đơn chuyển sang `finished`, kích hoạt mã bảo hành điện tử 30 ngày (`RD-BH-...`) và cộng sản lượng cho thợ. |
| **Luồng ngoại lệ** | **2a.** Thợ bấm *"Bỏ qua / Từ chối"*: Hệ thống giảm nhẹ tỷ lệ nhận việc (`acceptance_rate`) của thợ và giữ đơn cho kỹ thuật viên kế tiếp.<br>**4a.** Chi phí `final_price` vượt trần khung giá niêm yết (`max_price`): Hệ thống bắt buộc thợ phải nhập *Giải trình linh kiện/vật tư phát sinh* mới cho phép gửi nghiệm thu.<br>**5a.** Phát sinh bất đồng về chất lượng/chi phí: Khách hàng gửi *Báo cáo sự cố / Khiếu nại* để Admin tiếp nhận phân xử. |
| **Hậu điều kiện** | Đơn hàng hoàn tất khép kín vòng đời 5 bước, kích hoạt bảo hành 30 ngày và cập nhật đầy đủ thống kê thu nhập cho thợ. |

*Bảng 2.7. Đặc tả Use Case Tiếp nhận và Cập nhật tiến độ đơn hàng (UC05)*

### 2.6.6. Use Case: Đánh giá thợ và Tính điểm uy tín suy giảm theo thời gian (UC06)
| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Tên Use Case** | UC06 – Đánh giá thợ và Tính điểm uy tín |
| **Actor** | Khách hàng, Quản trị viên (Admin) |
| **Mô tả** | Khách hàng chấm điểm sao sau khi hoàn tất dịch vụ; hệ thống tự động tính lại điểm uy tín của thợ theo hàm suy giảm mũ theo thời gian (Exponential Time Decay). |
| **Tiền điều kiện** | Đơn hàng ở trạng thái `completed` hoặc `finished` và chưa có bản ghi đánh giá trước đó (`OneToOne`). |
| **Luồng chính** | 1. Khách hàng chấm điểm trên thang 1 – 5 sao và nhập nhận xét thực tế (tùy chọn).<br>2. Hệ thống lưu bản ghi `Review` gắn với đơn hàng và kỹ thuật viên.<br>3. Module `reputation` tự động tính lại điểm uy tín theo công thức trọng số suy giảm mũ $w_i = e^{-\ln(2) \cdot \Delta t_i / T_{1/2}}$ (chu kỳ bán rã $T_{1/2} = 90$ ngày), giúp các đánh giá gần đây có sức nặng lớn hơn đánh giá cũ.<br>4. Điểm uy tín mới được lưu vào `TechnicianProfile` và kết hợp làm trơn Bayes khi tính điểm ghép cặp tiếp theo. |
| **Luồng ngoại lệ** | **2a.** Bình luận chứa ngôn từ xúc phạm, spam hoặc nghi vấn dìm điểm đối thủ: Admin bấm *Ẩn* hoặc *Xóa vi phạm*; hệ thống lập tức gọi lại hàm tính điểm uy tín loại trừ đánh giá không hợp lệ. |
| **Hậu điều kiện** | Điểm uy tín và tổng lượt nhận xét của thợ phản ánh chính xác chất lượng phục vụ gần nhất. |

*Bảng 2.8. Đặc tả Use Case Đánh giá thợ và Tính điểm uy tín (UC06)*

### 2.6.7. Use Case: Cấu hình trọng số thuật toán ghép cặp (UC07)
| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Tên Use Case** | UC07 – Cấu hình trọng số thuật toán ghép cặp |
| **Actor** | Quản trị viên (Admin) |
| **Mô tả** | Cho phép Admin thiết lập và tinh chỉnh bộ 4 trọng số ($w_1, w_2, w_3, w_4$) của thuật toán MCDM riêng biệt cho từng loại dịch vụ sửa chữa. |
| **Tiền điều kiện** | Admin đã đăng nhập hệ thống quản trị; các danh mục dịch vụ đã được khởi tạo. |
| **Luồng chính** | 1. Admin mở màn hình *Cấu hình Trọng số Ghép cặp Đa tiêu chí*.<br>2. Admin chọn danh mục dịch vụ cần điều chỉnh (VD: *Khóa cửa* ưu tiên cự ly $w_1 = 0.50$; *Chống thấm* ưu tiên uy tín tay nghề $w_2 = 0.45$).<br>3. Admin kéo thanh trượt hoặc nhập giá trị thập phân cho $w_1$ (khoảng cách), $w_2$ (điểm uy tín), $w_3$ (tỷ lệ nhận việc), $w_4$ (mức độ sẵn sàng).<br>4. Hệ thống kiểm tra ràng buộc toán học: $\forall i, w_i \ge 0$ và $\sum_{i=1}^4 w_i = 1.0$.<br>5. Admin bấm *Lưu cấu hình*; hệ thống cập nhật bảng `AlgorithmWeightConfig` và áp dụng tức thì cho mọi phiên ghép cặp tiếp theo. |
| **Luồng ngoại lệ** | **4a.** Tổng 4 trọng số khác $1.0$ (100%) hoặc có giá trị âm: Hệ thống cảnh báo màu đỏ trực quan, khóa nút Lưu (phía Client) và ném ngoại lệ `ValidationError` (phía Server) cho đến khi tổng bằng đúng $1.0$. |
| **Hậu điều kiện** | Bộ trọng số mới của danh mục dịch vụ được lưu bền vững vào PostgreSQL và có hiệu lực ngay lập tức. |

*Bảng 2.9. Đặc tả Use Case Cấu hình trọng số thuật toán ghép cặp (UC07)*

---

# CHƯƠNG 3: THIẾT KẾ HỆ THỐNG

## 3.1. Kiến trúc hệ thống
Hệ thống **RADIX Repair Platform** được thiết kế theo kiến trúc **Client – Server phân tách hoàn toàn (Decoupled Layered Architecture)**, giao tiếp thông qua giao thức HTTP/JSON chuẩn RESTful API kết hợp xác thực phi trạng thái JWT:

```mermaid
flowchart TD
    subgraph Client_Tier["TẦNG GIAO DIỆN NGƯỜI DÙNG (FRONTEND SPA - REACT 19 + VITE 8)"]
        PublicMod["Phân hệ Công khai & Auth (Landing, Login, Register, AI Chatbot)"]
        ClientMod["Phân hệ Khách hàng (Bản đồ PostGIS, Auto-Dispatch Radar, Chat, Đơn hàng)"]
        WorkerMod["Phân hệ Thợ sửa chữa (Dashboard Thợ, Bật/Tắt Rảnh, Hồ sơ Pháp lý 3 tầng)"]
        AdminMod["Phân hệ Quản trị SaaS (KPI Charts, Duyệt giấy tờ, Trọng số MCDM, Khiếu nại)"]
        StateLayer["State & API Layer (AuthContext, AppContext, Axios JWT Interceptor)"]
    end

    subgraph Server_Tier["TẦNG DỊCH VỤ NGHIỆP VỤ (BACKEND - DJANGO 6.1 + DRF)"]
        AuthGate["CORS Middleware + SimpleJWT Auth + RBAC Permissions"]
        UsersApp["App users (Auth, Profile, Legal Credentials)"]
        PricingApp["App pricing (Categories & Reference Price Ceilings)"]
        OrdersApp["App orders (5-Step State Machine, Chat, SSE, 30d Warranty)"]
        MatchingApp["App matching (PostGIS Hard Filter + MCDM + Auto-Dispatch)"]
        RepApp["App reputation (Time-Decay Score, Bayesian Smoothing, Disputes)"]
    end

    subgraph Data_Tier["TẦNG CƠ SỞ DỮ LIỆU KHÔNG GIAN (DATABASE TIER)"]
        PG[("PostgreSQL 18 + PostGIS 3.x Spatial Engine (SRID 4326)")]
    end

    PublicMod --> StateLayer
    ClientMod --> StateLayer
    WorkerMod --> StateLayer
    AdminMod --> StateLayer
    StateLayer -->|"REST API (JSON / Bearer JWT)"| AuthGate
    AuthGate --> UsersApp
    AuthGate --> PricingApp
    AuthGate --> OrdersApp
    AuthGate --> MatchingApp
    AuthGate --> RepApp
    UsersApp --> PG
    PricingApp --> PG
    OrdersApp --> PG
    MatchingApp -->|"ST_DWithin / Distance"| PG
    RepApp --> PG
```

*Hình 3.1. Sơ đồ kiến trúc tổng thể hệ thống Client - Server (React + DRF + PostGIS)*

**Đặc điểm nổi bật của kiến trúc:**
- **Tầng Presentation (Frontend):** Xây dựng bằng **React 19** và **Tailwind CSS**, tổ chức theo các module miền nghiệp vụ (`public`, `client`, `worker`, `admin`), sử dụng `ProtectedRoute` để kiểm soát truy cập theo vai trò ngay trên trình duyệt.
- **Tầng Business Logic (Backend):** Xây dựng bằng **Django 6.1** và **Django REST Framework**, chia tách rõ tầng *Views/Serializers* (xử lý HTTP & kiểm tra dữ liệu vào) và tầng *Domain Services* (`matching/services.py`, `reputation/services.py` chứa thuật toán thuần túy).
- **Tầng Spatial Database:** Sử dụng **PostgreSQL** tích hợp phần mở rộng không gian **PostGIS**, lưu trữ tọa độ địa lý dưới dạng `Geography PointField (SRID=4326)` giúp tính khoảng cách mặt cầu chính xác tới từng mét trên địa bàn TP. Đà Nẵng.

## 3.2. Technology Stack
| Phân tầng (Layer) | Công nghệ / Thư viện | Phiên bản | Lý do lựa chọn cho đề tài |
| :--- | :--- | :---: | :--- |
| **Frontend** | **React.js** | `19.2` | Kiến trúc Component-based hiện đại, tốc độ cập nhật giao diện thời gian thực mượt mà cho Radar ghép thợ và khung Chat. |
| | **Vite** | `8.3` | Công cụ đóng gói thế hệ mới, khởi động tức thì và tối ưu kích thước bản build sản xuất. |
| | **React Router DOM** | `7.18` | Hỗ trợ Nested Layouts (`MainLayout`, `AdminLayout`) và bảo vệ route phân quyền (`ProtectedRoute`). |
| | **Tailwind CSS + Lucide** | `3.4+ / 1.77` | Xây dựng hệ thống Design System đồng bộ, chuẩn Responsive đa thiết bị và biểu tượng trực quan. |
| **Backend** | **Python** | `3.12+` | Ngôn ngữ mạnh mẽ, rõ ràng cho cài đặt các mô hình toán học MCDM, làm trơn Bayes và hàm mũ suy giảm. |
| | **Django & DRF** | `6.1` | Bảo mật cao (chống SQL Injection, XSS, CSRF), tích hợp sẵn GeoDjango ORM làm việc trực tiếp với dữ liệu không gian. |
| | **SimpleJWT** | `5.x` | Xác thực phi trạng thái tiêu chuẩn công nghiệp thông qua cặp `access_token` (1 ngày) và `refresh_token` (7 ngày). |
| **Database** | **PostgreSQL + PostGIS** | `16+ / 3.x` | Đảm bảo toàn vẹn giao dịch ACID cho đơn hàng và hỗ trợ truy vấn bán kính địa lý `Distance` / `D(km=15)` tốc độ cao. |
| **Công cụ** | **Git, GitHub, VS Code** | Latest | Quản lý phiên bản mã nguồn, kiểm thử tự động và cộng tác theo quy trình Scrum. |

*Bảng 3.1. Ngăn xếp công nghệ (Technology Stack)*

## 3.3. Thiết kế Database (ERD)
Lược đồ cơ sở dữ liệu quan hệ – không gian gồm **9 bảng chính** liên kết chặt chẽ với nhau như thể hiện trong sơ đồ ERD dưới đây:

```mermaid
erDiagram
    USERS_USER ||--o| USERS_CUSTOMERPROFILE : "1-1"
    USERS_USER ||--o| USERS_TECHNICIANPROFILE : "1-1"
    USERS_CUSTOMERPROFILE }o--o{ USERS_TECHNICIANPROFILE : "favorite_technicians (M-N)"
    ORDERS_SERVICECATEGORY }o--o{ USERS_TECHNICIANPROFILE : "categories (M-N)"
    ORDERS_SERVICECATEGORY ||--o| MATCHING_ALGORITHMWEIGHTCONFIG : "1-1"
    USERS_USER ||--o{ ORDERS_REPAIRORDER : "customer_orders"
    USERS_USER ||--o{ ORDERS_REPAIRORDER : "technician_orders"
    ORDERS_SERVICECATEGORY ||--o{ ORDERS_REPAIRORDER : "category"
    ORDERS_REPAIRORDER ||--o{ ORDERS_ORDERMESSAGE : "messages"
    ORDERS_REPAIRORDER ||--o| REPUTATION_REVIEW : "1-1 review"
    ORDERS_REPAIRORDER ||--o{ REPUTATION_DISPUTE : "disputes"
    USERS_TECHNICIANPROFILE ||--o{ REPUTATION_REVIEW : "reviews_received"

    USERS_USER {
        uuid id PK
        varchar username UK
        varchar email
        varchar password
        varchar first_name
        varchar last_name
        varchar phone
        varchar role "customer | technician | admin"
        varchar avatar_url
        boolean is_active
    }

    USERS_CUSTOMERPROFILE {
        uuid user_id PK,FK
        varchar address
        float latitude
        float longitude
        geography location "Point(4326)"
    }

    USERS_TECHNICIANPROFILE {
        uuid user_id PK,FK
        varchar specialty
        int experience_years
        varchar address
        float latitude
        float longitude
        geography location "Point(4326)"
        jsonb operating_areas
        jsonb certificates "3-tier legal docs"
        boolean is_available
        varchar approval_status "pending | approved | rejected"
        text rejection_reason
        float acceptance_rate
        float reputation_score
        int reviews_count
        int completed_jobs
    }

    ORDERS_SERVICECATEGORY {
        uuid id PK
        slug code UK
        varchar name
        varchar icon
        text description
        int min_price
        int max_price
        varchar unit
        jsonb popular_services
    }

    MATCHING_ALGORITHMWEIGHTCONFIG {
        bigint id PK
        uuid category_id FK,UK
        float w1_distance
        float w2_reputation
        float w3_acceptance
        float w4_availability
        float max_radius_km
        datetime updated_at
    }

    ORDERS_REPAIRORDER {
        uuid id PK
        varchar order_number UK
        uuid customer_id FK
        uuid technician_id FK
        uuid category_id FK
        varchar service_title
        text description
        varchar customer_address
        geography location "Point(4326)"
        varchar urgency "immediate | scheduled"
        varchar scheduled_time
        varchar estimated_price
        int final_price
        text price_note
        varchar status "pending..finished | cancelled"
        varchar warranty_code
        text cancel_reason
        datetime created_at
    }

    ORDERS_ORDERMESSAGE {
        uuid id PK
        uuid order_id FK
        uuid sender_id FK
        varchar sender_name
        boolean is_system
        text text
        datetime created_at
    }

    REPUTATION_REVIEW {
        uuid id PK
        uuid order_id FK,UK
        uuid customer_id FK
        uuid technician_id FK
        smallint rating "1..5"
        text comment
        boolean is_visible
        datetime created_at
    }

    REPUTATION_DISPUTE {
        uuid id PK
        varchar dispute_code UK
        uuid order_id FK
        uuid customer_id FK
        uuid technician_id FK
        varchar issue_type
        text description
        varchar status "pending | in_review | resolved"
        text resolution_note
        datetime created_at
    }
```

*Hình 3.2. Sơ đồ thực thể quan hệ (ERD) cơ sở dữ liệu hệ thống*

## 3.4. Mô tả các bảng dữ liệu

### 3.4.1. Bảng `users_user` (Tài khoản người dùng trung tâm)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK, Default `uuid4` | Khóa chính định danh duy nhất người dùng |
| `username` | `VARCHAR(150)` | Unique, Not Null | Tên đăng nhập tài khoản |
| `email` | `VARCHAR(254)` | Not Null | Địa chỉ email liên hệ và đăng ký |
| `password` | `VARCHAR(128)` | Not Null | Chuỗi băm mật khẩu một chiều |
| `first_name`, `last_name` | `VARCHAR(150)` | Not Null | Họ đệm và tên người dùng |
| `phone` | `VARCHAR(20)` | Nullable | Số điện thoại liên lạc trực tiếp |
| `role` | `VARCHAR(20)` | Choice (`customer`, `technician`, `admin`) | Vai trò phân quyền RBAC trên hệ thống |
| `avatar_url` | `VARCHAR(500)` | Nullable | Đường dẫn ảnh đại diện |
| `is_active` | `BOOLEAN` | Default `True` | Trạng thái hoạt động (`False` khi bị Admin khóa tài khoản) |

*Bảng 3.2. Cấu trúc bảng `users_user`*

### 3.4.2. Bảng `users_customerprofile` (Hồ sơ khách hàng)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `user_id` | `UUID` | PK, FK → `users_user` | Liên kết 1–1 với tài khoản khách hàng |
| `address` | `VARCHAR(255)` | Nullable | Địa chỉ nhận dịch vụ mặc định tại Đà Nẵng |
| `latitude`, `longitude` | `FLOAT` | Nullable | Vĩ độ và kinh độ địa lý |
| `location` | `PointField(4326)` | Geography, Nullable | Điểm không gian PostGIS tự động sinh từ `lat/lng` |
| `favorite_technicians` | `ManyToMany` | → `TechnicianProfile` | Danh sách các thợ yêu thích mà khách đã lưu |

*Bảng 3.3. Cấu trúc bảng `users_customerprofile`*

### 3.4.3. Bảng `users_technicianprofile` (Hồ sơ chuyên môn & pháp lý thợ)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `user_id` | `UUID` | PK, FK → `users_user` | Liên kết 1–1 với tài khoản kỹ thuật viên |
| `specialty` | `VARCHAR(150)` | Not Null | Chức danh chuyên môn (VD: *Kỹ sư Điện & Điều hòa*) |
| `categories` | `ManyToMany` | → `ServiceCategory` | Các nhóm dịch vụ sửa chữa đảm nhận |
| `experience_years` | `INTEGER` | $\ge 0$, Default `1` | Số năm kinh nghiệm thực tế |
| `address` | `VARCHAR(255)` | Default `'TP. Đà Nẵng'` | Địa chỉ trạm xuất phát của thợ |
| `location` | `PointField(4326)` | Geography, Spatial Index | Tọa độ không gian PostGIS dùng để lọc bán kính $R_{\max}$ |
| `operating_areas` | `JSONB` | Default `[]` | Mảng các quận phụ trách (Hải Châu, Sơn Trà...) |
| `certificates` | `JSONB` | Default `[]` | Danh sách giấy tờ 3 tầng (`docType`, `docNumber`, `expiryDate`, `verified`) |
| `is_available` | `BOOLEAN` | Default `True` | Trạng thái sẵn sàng nhận việc (tự tắt khi đang sửa ca khác) |
| `approval_status` | `VARCHAR(20)` | `pending \| approved \| rejected` | Trạng thái xét duyệt hồ sơ của Admin |
| `rejection_reason` | `TEXT` | Default `''` | Lý do từ chối hồ sơ để thợ bổ sung lại |
| `acceptance_rate` | `FLOAT` | $0..100$, Default `100.0` | Tỷ lệ chấp nhận đơn hàng đề xuất (%) |
| `reputation_score` | `FLOAT` | $1.0..5.0$, Default `5.0` | Điểm uy tín tính theo hàm suy giảm mũ theo thời gian |
| `reviews_count` | `INTEGER` | Default `0` | Tổng số lượt đánh giá hợp lệ (`is_visible = True`) |
| `completed_jobs` | `INTEGER` | Default `0` | Tổng số đơn sửa chữa đã nghiệm thu hoàn tất |

*Bảng 3.4. Cấu trúc bảng `users_technicianprofile`*

### 3.4.4. Bảng `orders_servicecategory` (Danh mục dịch vụ & khung giá)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | Mã định danh danh mục |
| `code` | `SLUG(50)` | Unique | Mã định danh ngắn (`electric`, `plumbing`, `hvac`...) |
| `name` | `VARCHAR(100)` | Not Null | Tên hiển thị tiếng Việt của nhóm dịch vụ |
| `min_price`, `max_price` | `INTEGER` | $\ge 0$ | Biên độ giá tham khảo tối thiểu và tối đa niêm yết (VNĐ) |
| `unit` | `VARCHAR(40)` | Default `'lần sửa'` | Đơn vị tính (`lần sửa`, `máy`, `bộ cửa`, `m²`) |
| `popular_services` | `JSONB` | Default `[]` | Danh sách các hạng mục công việc phổ biến trong nhóm |

*Bảng 3.5. Cấu trúc bảng `orders_servicecategory`*

### 3.4.5. Bảng `orders_repairorder` (Đơn hàng sửa chữa)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | Khóa chính đơn hàng |
| `order_number` | `VARCHAR(20)` | Unique (`RDX-XXXX`) | Mã vận đơn hiển thị cho khách hàng và thợ |
| `customer_id` | `UUID` | FK → `users_user` | Khách hàng tạo yêu cầu |
| `technician_id` | `UUID` | FK → `users_user`, Nullable | Kỹ thuật viên được ghép / tiếp nhận đơn |
| `category_id` | `UUID` | FK → `ServiceCategory` | Nhóm dịch vụ sửa chữa |
| `service_title`, `description` | `VARCHAR / TEXT` | Not Null | Tiêu đề sự cố và mô tả tình trạng chi tiết |
| `customer_address` | `VARCHAR(255)` | Not Null | Địa chỉ sửa chữa thực tế |
| `location` | `PointField(4326)` | Geography | Tọa độ điểm hẹn của khách hàng |
| `urgency`, `scheduled_time` | `VARCHAR` | `immediate \| scheduled` | Mức độ khẩn cấp và khung giờ hẹn |
| `estimated_price` | `VARCHAR(100)` | Auto-filled | Chuỗi khoảng giá niêm yết lúc đặt đơn |
| `final_price` | `INTEGER` | Nullable | Chi phí thực tế do thợ báo khi hoàn thành |
| `price_note` | `TEXT` | Blank | Giải trình vật tư phát sinh (bắt buộc nếu `final_price > max_price`) |
| `status` | `VARCHAR(20)` | 6 trạng thái | `pending`, `accepted`, `in_progress`, `completed`, `finished`, `cancelled` |
| `warranty_code` | `VARCHAR(30)` | Blank | Mã bảo hành điện tử 30 ngày (`RD-BH-...`) |
| `cancel_reason` | `TEXT` | Blank | Lý do hủy đơn bắt buộc do khách hàng cung cấp |
| `created_at` .. `cancelled_at` | `DATETIME` | Timestamps | Dấu thời gian theo dõi toàn bộ vòng đời đơn hàng |

*Bảng 3.6. Cấu trúc bảng `orders_repairorder`*

### 3.4.6. Bảng `orders_ordermessage` (Tin nhắn trao đổi theo đơn)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | Khóa chính tin nhắn |
| `order_id` | `UUID` | FK → `RepairOrder` | Phòng hội thoại của đơn hàng tương ứng |
| `sender_id` | `UUID` | FK → `users_user`, Nullable | Người gửi (`NULL` nếu là thông báo tự động của hệ thống) |
| `sender_name` | `VARCHAR(120)` | Not Null | Tên hiển thị người gửi |
| `is_system` | `BOOLEAN` | Default `False` | Đánh dấu tin nhắn điều phối / hủy đơn từ hệ thống |
| `text` | `TEXT` | Not Null | Nội dung tin nhắn trao đổi |
| `created_at` | `DATETIME` | Auto Now Add | Thời điểm gửi tin nhắn |

*Bảng 3.7. Cấu trúc bảng `orders_ordermessage`*

### 3.4.7. Bảng `matching_algorithmweightconfig` (Cấu hình trọng số MCDM)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | PK | Khóa chính cấu hình |
| `category_id` | `UUID` | OneToOne → `ServiceCategory` | Danh mục dịch vụ áp dụng bộ trọng số |
| `w1_distance` | `FLOAT` | $\ge 0$, Default `0.35` | Trọng số tiêu chí khoảng cách địa lý |
| `w2_reputation` | `FLOAT` | $\ge 0$, Default `0.30` | Trọng số tiêu chí điểm uy tín & năng lực |
| `w3_acceptance` | `FLOAT` | $\ge 0$, Default `0.20` | Trọng số tiêu chí tỷ lệ nhận việc |
| `w4_availability` | `FLOAT` | $\ge 0$, Default `0.15` | Trọng số tiêu chí độ rảnh / tải công việc hiện tại |
| `max_radius_km` | `FLOAT` | Default `15.0` | Bán kính lọc cứng PostGIS tối đa (km) |

*Bảng 3.8. Cấu trúc bảng `matching_algorithmweightconfig` (ràng buộc `clean()`: $\sum_{k=1}^4 w_k = 1.0$)*

### 3.4.8. Bảng `reputation_review` (Đánh giá chất lượng thợ)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | Khóa chính đánh giá |
| `order_id` | `UUID` | OneToOne → `RepairOrder` | Mỗi đơn hoàn tất chỉ được đánh giá tối đa 1 lần |
| `customer_id` | `UUID` | FK → `users_user` | Khách hàng thực hiện đánh giá |
| `technician_id` | `UUID` | FK → `TechnicianProfile` | Kỹ thuật viên nhận đánh giá |
| `rating` | `SMALLINT` | Validator `1..5` | Điểm số sao từ 1 đến 5 |
| `comment` | `TEXT` | Blank | Nhận xét chi tiết sau sửa chữa |
| `is_visible` | `BOOLEAN` | Default `True` | `False` khi bị Admin ẩn do spam/vi phạm |
| `created_at` | `DATETIME` | Auto Now Add | Mốc thời gian dùng để tính độ tuổi đánh giá $\Delta t_i$ |

*Bảng 3.9. Cấu trúc bảng `reputation_review`*

### 3.4.9. Bảng `reputation_dispute` (Khiếu nại & tranh chấp)
| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | Khóa chính bản ghi khiếu nại |
| `dispute_code` | `VARCHAR(20)` | Unique (`DSP-XXX`) | Mã hồ sơ tranh chấp |
| `order_id` | `UUID` | FK → `RepairOrder` | Đơn hàng phát sinh tranh chấp |
| `customer_id`, `technician_id` | `UUID` | FK → `users_user` | Hai bên liên quan trong khiếu nại |
| `issue_type`, `description` | `VARCHAR / TEXT` | Not Null | Phân loại sự cố và nội dung phản ánh chi tiết |
| `status` | `VARCHAR(20)` | `pending \| in_review \| resolved` | Trạng thái xử lý của Admin |
| `resolution_note` | `TEXT` | Blank | Kết luận và phương án giải quyết chính thức của Admin |

*Bảng 3.10. Cấu trúc bảng `reputation_dispute`*

## 3.5. Thiết kế API
Toàn bộ API được thiết kế tuân thủ chuẩn RESTful dưới tiền tố `/api/`:

| Method | Endpoint | Mô tả nghiệp vụ | Phân quyền |
| :---: | :--- | :--- | :---: |
| `POST` | `/api/register/` | Đăng ký tài khoản mới (Khách hàng / Thợ) & cấp JWT | Public |
| `POST` | `/api/token/` | Đăng nhập xác thực & nhận cặp `access` / `refresh` token | Public |
| `GET/PATCH` | `/api/profile/` | Xem và cập nhật thông tin hồ sơ cá nhân | Authenticated |
| `POST` | `/api/change-password/` | Đổi mật khẩu bảo mật tài khoản | Authenticated |
| `GET` | `/api/categories/` | Danh sách danh mục dịch vụ & khung giá niêm yết | Public |
| `POST/PATCH/DELETE` | `/api/categories/<code>/` | Thêm / sửa / xóa danh mục dịch vụ & khoảng giá | Admin |
| `GET` | `/api/technicians/` | Tìm kiếm thợ đã duyệt theo tên, chuyên môn, quận Đà Nẵng | Public |
| `GET/PATCH` | `/api/worker/profile/` | Thợ cập nhật chuyên môn, khu vực & bộ chứng chỉ 3 tầng | Technician |
| `POST` | `/api/worker/availability/` | Thợ gạt nút Bật / Tắt trạng thái rảnh nhận việc | Technician |
| `POST` | `/api/matching/recommend/` | Chạy lọc cứng PostGIS + xếp hạng thợ theo điểm MCDM | Public |
| `POST` | `/api/matching/auto-dispatch/` | Quét Radar & ghép tự động thợ rảnh `#1` tạo đơn nhận ngay | Authenticated |
| `GET/PUT` | `/api/matching/weights/<code>/` | Xem & cập nhật bộ trọng số $w_1..w_4$ ($\sum w_i = 1.0$) | Admin |
| `GET/POST` | `/api/orders/` | Lấy danh sách đơn theo vai trò / Tạo đơn đặt lịch mới | Authenticated |
| `POST` | `/api/orders/<id>/accept/` | Thợ chấp nhận đơn hàng mới | Technician |
| `POST` | `/api/orders/<id>/decline/` | Thợ từ chối đơn (giảm nhẹ `acceptance_rate`) | Technician |
| `POST` | `/api/orders/<id>/start/` | Thợ bắt đầu sửa (tự động chuyển `is_available = False`) | Technician |
| `POST` | `/api/orders/<id>/complete/` | Thợ báo hoàn thành & kê khai giá (kiểm tra trần giá) | Technician |
| `POST` | `/api/orders/<id>/confirm/` | Khách nghiệm thu & kích hoạt bảo hành điện tử 30 ngày | Customer |
| `POST` | `/api/orders/<id>/cancel/` | Khách hủy đơn hàng (bắt buộc truyền `cancel_reason`) | Customer / Admin |
| `GET/POST` | `/api/orders/<id>/messages/` | Tải lịch sử hội thoại & gửi tin nhắn Chat trực tiếp | Order Peer / Admin |
| `POST` | `/api/reviews/` | Khách chấm 1–5 sao & kích hoạt tính lại điểm Time-Decay | Customer |
| `POST/DELETE` | `/api/admin/reviews/<id>/moderate/` | Admin ẩn/hiện hoặc xóa đánh giá gian lận | Admin |
| `GET/POST` | `/api/disputes/` | Khách gửi báo cáo sự cố / Xem danh sách khiếu nại | Authenticated |
| `POST` | `/api/admin/disputes/<id>/resolve/` | Admin ghi nhận kết luận phân xử tranh chấp | Admin |
| `POST` | `/api/admin/technicians/<id>/<action>/` | Admin phê duyệt (`approve`) hoặc từ chối (`reject`) hồ sơ thợ | Admin |

*Bảng 3.11. Danh sách các API Endpoints chính của hệ thống (chi tiết Request/Response xem Phụ lục C)*

## 3.6. Giao diện hệ thống
Giao diện được thiết kế theo hệ thống nhận diện **RADIX Trust & Clarity** (nền sáng `#FFFFFF / #F8FAFC`, màu chủ đạo Xanh kỹ thuật `#1D4ED8` kết hợp Xanh cổ vịt `#0D9488`, phông chữ *Plus Jakarta Sans*, *Be Vietnam Pro* và *JetBrains Mono* cho số liệu):

### 3.6.1. Màn hình Trang chủ & Điều phối nhanh (`LandingPage.jsx`)
- **Split Hero cân đối trên khung nhìn `1440x900`:** Tích hợp hộp điều phối thông minh (chọn nhóm dịch vụ, nhập địa chỉ hoặc bấm nút `GPS` định vị thực tế tại Đà Nẵng, nút **`Gọi thợ ngay (Ghép tự động)`**), bảng giá 6 danh mục khảo sát `0đ`, quy trình 3 bước minh bạch, khu vực tìm thợ theo tên và bong bóng **Trợ lý AI RADIX** ở góc phải dưới.

### 3.6.2. Màn hình Đăng nhập & Phân quyền (`LoginPage.jsx`)
- Hỗ trợ đăng nhập bằng tài khoản/email kết hợp hộp chọn nhanh 3 vai trò kiểm thử (*Khách hàng, Thợ, Admin*), hiển thị cảnh báo rõ ràng nếu tài khoản bị khóa hoặc khi khách vãng lai được chuyển hướng sang để xác thực trước khi đặt thợ.

### 3.6.3. Màn hình Đăng yêu cầu, Bản đồ PostGIS & Radar Ghép thợ (`RequestMatching.jsx`)
- Cột trái là biểu mẫu thông tin sự cố kèm khung giá tham khảo tự động; cột phải tích hợp **Bản đồ Không gian Tọa độ Đà Nẵng (`DaNangDispatchMap`)** hiển thị bán kính 15 km quanh Sông Hàn, vị trí khách và các ghim điểm số thợ, nối tiếp bởi danh sách xếp hạng chi tiết và cửa sổ **Radar Điều phối Tự động (`AutoDispatchModal`)** hiển thị ETA phút di chuyển.

### 3.6.4. Màn hình Theo dõi đơn hàng, Chat trực tiếp & Nghiệm thu (`ClientOrders.jsx`, `DirectChatModal.jsx`)
- Hiển thị thanh tiến trình trạng thái 5 bước trực quan, cửa sổ Chat 2 chiều thời gian thực có gợi ý câu hỏi nhanh & đính kèm ảnh hiện trường, hộp thoại **Hủy đơn bắt buộc nêu lý do**, **Gửi khiếu nại** và **Nghiệm thu kích hoạt bảo hành 30 ngày**.

### 3.6.5. Màn hình Bàn làm việc Thợ & Hồ sơ pháp lý 3 tầng (`WorkerDashboard.jsx`, `WorkerProfileReg.jsx`)
- Trang bị nút gạt **Bật / Tắt nhận việc** nổi bật, 4 thẻ thống kê cá nhân, danh sách đơn chờ đúng chuyên môn, cảnh báo bắt buộc kê khai vật tư khi nhập chi phí vượt trần niêm yết, và biểu mẫu nộp giấy tờ pháp lý 3 tầng có kiểm tra hạn 24 tháng của Thẻ An toàn điện.

### 3.6.6. Màn hình Quản trị viên SaaS (`AdminLayout.jsx`, `AdminDashboard.jsx`, `AlgorithmConfig.jsx`)
- Giao diện quản trị chuyên nghiệp gồm Sidebar dọc chia nhóm mục có badge đếm việc chờ xử lý, Topbar tìm kiếm & chuông thông báo, 4 thẻ KPI kèm thanh tiến độ mảnh, **Biểu đồ Đường cong Kép 12 tháng**, **Biểu đồ Vòng cung Đồng tâm**, 2 bảng dữ liệu vận hành, bàn đối chiếu phóng to ảnh giấy tờ thợ và bảng thanh trượt cấu hình trọng số $w_1..w_4$.

## 3.7. Sơ đồ tuần tự (Sequence Diagrams)

### 3.7.1. Sequence Diagram: Đăng nhập & Cấp phát JWT
```mermaid
sequenceDiagram
    actor User as Người dùng
    participant UI as React Frontend (LoginPage)
    participant API as Django DRF (/api/token/ & /api/profile/)
    participant DB as PostgreSQL

    User->>UI: 1. Nhập username/email & mật khẩu
    UI->>API: 2. POST /api/token/ {username, password}
    API->>DB: 3. Truy vấn User & kiểm tra is_active, đối chiếu hash mật khẩu
    alt Thông tin sai hoặc tài khoản bị khóa
        DB-->>API: Không hợp lệ / is_active = False
        API-->>UI: 401 Unauthorized
        UI-->>User: Hiển thị thông báo lỗi tương ứng
    else Xác thực hợp lệ
        DB-->>API: Trả về đối tượng User
        API-->>UI: 200 OK {access_token, refresh_token}
        UI->>API: 4. GET /api/profile/ (Authorization: Bearer access_token)
        API->>DB: 5. Đọc thông tin hồ sơ & vai trò (role)
        DB-->>API: Dữ liệu Profile
        API-->>UI: 200 OK {id, full_name, role, ...}
        UI-->>User: 6. Lưu JWT & điều hướng theo đúng vai trò RBAC
    end
```

*Hình 3.9. Sơ đồ tuần tự chức năng Đăng nhập & Xác thực JWT*

### 3.7.2. Sequence Diagram: Đăng yêu cầu & Ghép cặp thợ đa tiêu chí (PostGIS + MCDM)
```mermaid
sequenceDiagram
    actor Cust as Khách hàng
    participant UI as RequestMatching UI
    participant View as Matching API (/api/matching/)
    participant Svc as MCDM Service (matching/services.py)
    participant GIS as PostgreSQL + PostGIS

    Cust->>UI: 1. Chọn dịch vụ, nhập vị trí Đà Nẵng & bấm Gọi thợ / Tìm thợ
    UI->>View: 2. POST /api/matching/recommend/ (hoặc /auto-dispatch/)
    View->>Svc: 3. recommend_technicians(category_code, lat, lng)
    Svc->>GIS: 4. Đọc cấu hình trọng số (w1..w4, R_max = 15km)
    Svc->>GIS: 5. Hard Filter: approved=True, active=True, category khớp, Distance <= 15km
    GIS-->>Svc: Danh sách ứng viên kèm khoảng cách cầu geo_distance (km)
    loop Duyệt từng kỹ thuật viên ứng viên
        Svc->>Svc: 6. Kiểm tra hạn Thẻ An toàn điện (NĐ 44/2016) & ca đang sửa
        Svc->>Svc: 7. Tính S_dist, S_rep (Bayesian + Bonus chứng chỉ), S_acc, S_avail
        Svc->>Svc: 8. Tính tổng điểm S = (w1*S1 + w2*S2 + w3*S3 + w4*S4) * 100
    end
    Svc-->>View: 9. Danh sách thợ sắp xếp giảm dần theo điểm S (< 3 giây)
    View-->>UI: 200/201 JSON {results, weights_used, matched_technician}
    UI-->>Cust: 10. Hiển thị xếp hạng trên Bản đồ & Thẻ thợ (hoặc ghép chuyến tức thì)
```

*Hình 3.10. Sơ đồ tuần tự chức năng Ghép cặp đề xuất thợ (PostGIS + MCDM)*

### 3.7.3. Sequence Diagram: Vòng đời xử lý đơn hàng & Nghiệm thu bảo hành
```mermaid
sequenceDiagram
    actor Cust as Khách hàng
    actor Tech as Thợ sửa chữa
    participant API as RepairOrderViewSet (/api/orders/)
    participant DB as PostgreSQL

    Cust->>API: 1. POST /api/orders/ (Tạo yêu cầu sửa chữa)
    API->>DB: Lưu RepairOrder (status = 'pending')
    Tech->>API: 2. POST /api/orders/{id}/accept/
    API->>DB: Cập nhật status = 'accepted', gán technician, tăng nhẹ acceptance_rate
    Tech->>API: 3. POST /api/orders/{id}/start/ (Đã đến nhà khách)
    API->>DB: status = 'in_progress', đặt TechnicianProfile.is_available = False
    Tech->>API: 4. POST /api/orders/{id}/complete/ {final_price, price_note}
    API->>DB: Kiểm tra trần giá niêm yết -> Lưu status = 'completed', mở lại is_available = True
    Cust->>API: 5. POST /api/orders/{id}/confirm/ (Khách nghiệm thu thiết bị)
    API->>DB: status = 'finished', sinh mã bảo hành 30 ngày RD-BH-{order_number}, completed_jobs += 1
    API-->>Cust: Trả về phiếu bảo hành điện tử 30 ngày
```

*Hình 3.11. Sơ đồ tuần tự quy trình Tiếp nhận, Thi công & Nghiệm thu đơn hàng*

### 3.7.4. Sequence Diagram: Đánh giá thợ & Tính điểm uy tín suy giảm theo thời gian
```mermaid
sequenceDiagram
    actor Cust as Khách hàng
    participant API as ReviewCreateView (/api/reviews/)
    participant RepSvc as Reputation Service (reputation/services.py)
    participant DB as PostgreSQL

    Cust->>API: 1. POST /api/reviews/ {order, rating: 1..5, comment}
    API->>DB: 2. Kiểm tra đơn thuộc khách, đã hoàn thành & chưa từng đánh giá
    API->>DB: 3. Tạo bản ghi Review (is_visible = True)
    API->>RepSvc: 4. recalculate_technician_reputation(technician_profile, half_life=90)
    RepSvc->>DB: 5. Truy vấn toàn bộ Review hợp lệ (is_visible = True) của thợ
    RepSvc->>RepSvc: 6. Tính trọng số mũ w_i = exp(-ln(2) * age_days / 90) cho từng đánh giá
    RepSvc->>DB: 7. Cập nhật reputation_score = sum(w_i * r_i) / sum(w_i) & reviews_count
    API-->>Cust: 201 Created {review, reputation_score}
```

*Hình 3.12. Sơ đồ tuần tự chức năng Đánh giá & Tính điểm uy tín suy giảm theo thời gian*

---

# CHƯƠNG 4: TRIỂN KHAI VÀ KIỂM THỬ

## 4.1. Môi trường phát triển
| Thành phần | Thông tin phiên bản & cấu hình |
| :--- | :--- |
| **Hệ điều hành** | Windows 11 64-bit (tương thích Linux / macOS) |
| **IDE & Trình soạn thảo** | Visual Studio Code / Google Antigravity IDE |
| **Môi trường Python** | Python `3.12+` / `3.14` (Virtualenv độc lập trong `home_repair/venv/`) |
| **Backend Framework** | Django `6.1.1`, Django REST Framework, `djangorestframework-simplejwt`, `django-cors-headers` |
| **Môi trường Node.js** | Node.js `v20+ LTS`, `npm` |
| **Frontend Libraries** | React `19.2.8`, Vite `8.3.0`, React Router DOM `7.18.4`, Tailwind CSS, Axios `1.20`, Lucide-React |
| **Hệ quản trị CSDL** | PostgreSQL `18.x` kèm phần mở rộng không gian **PostGIS `3.x`** (GDAL/GEOS) |
| **Quản lý mã nguồn & UI** | Git `2.x`, Google Stitch Design System, Chrome DevTools |

*Bảng 4.1. Môi trường phát triển và công cụ sử dụng*

## 4.2. Cấu trúc source code
Mã nguồn của dự án được tổ chức phân tách rõ ràng giữa hai thư mục gốc `frontend/` (SPA giao diện người dùng) và `home_repair/` (Backend API & PostGIS):

### Cấu trúc thư mục Frontend (`frontend/src/`)
```text
frontend/src/
├── api/
│   └── axiosClient.js             # Cấu hình Axios & Interceptor tự gắn JWT Bearer Token
├── components/
│   ├── common/                    # Component dùng chung toàn hệ thống
│   │   ├── AIChatWidget.jsx       # Trợ lý ảo AI tư vấn giá & điều hướng đặt thợ
│   │   ├── AutoDispatchModal.jsx  # Cửa sổ Radar ghép thợ tự động 1 chạm kiểu Grab
│   │   ├── DaNangDispatchMap.jsx  # Bản đồ không gian tọa độ thợ bán kính 15 km Đà Nẵng
│   │   ├── DirectBookingModal.jsx # Đặt lịch trực tiếp với kỹ thuật viên đã chọn
│   │   ├── Footer.jsx             # Chân trang thông tin trạm điều phối
│   │   ├── Modal.jsx              # Khung hộp thoại dùng chung
│   │   ├── Navbar.jsx             # Thanh điều hướng & Demo Role Switcher
│   │   ├── ProtectedRoute.jsx     # Kiểm soát phân quyền RBAC trên đường dẫn
│   │   ├── RadixLogo.jsx          # Nhận diện thương hiệu RADIX
│   │   ├── RatingStars.jsx        # Hiển thị & chọn sao đánh giá 1-5
│   │   ├── StatusBadge.jsx        # Nhãn trạng thái đơn hàng & xét duyệt hồ sơ
│   │   └── TechnicianProfileModal.jsx # Chi tiết năng lực & giấy tờ pháp lý thợ
│   └── layout/
│       ├── MainLayout.jsx         # Bố cục cho cổng Khách hàng & Thợ
│       └── AdminLayout.jsx        # Bố cục SaaS chuyên biệt (Sidebar + Topbar) cho Admin
├── context/
│   ├── AuthContext.jsx            # Quản lý phiên JWT, đăng ký, đăng nhập, khóa tài khoản
│   └── AppContext.jsx             # Kho trạng thái trung tâm đồng bộ Backend & LocalStorage
├── data/
│   └── mockData.js                # Bộ dữ liệu khởi tạo chuẩn hóa địa bàn TP. Đà Nẵng
├── modules/
│   ├── public/                    # LandingPage, LoginPage, RegisterPage, ProfilePage
│   ├── client/                    # RequestMatching, ClientOrders, DirectChatModal,
│   │                              # TechniciansDirectory, FavoriteWorkers
│   ├── worker/                    # WorkerDashboard, WorkerProfileReg
│   └── admin/                     # AdminDashboard, WorkerApprovals, UserCategoryMgmt,
│                                  # AlgorithmConfig, DisputeReviewMgmt
├── services/
│   ├── backendApi.js              # Tầng giao tiếp REST API & ánh xạ dữ liệu (Mapper)
│   └── mockApi.js                 # Bộ tính toán dự phòng MCDM, Haversine & Geocoding Đà Nẵng
└── utils/
    └── credentialUtils.js         # Chuẩn hóa giấy tờ 3 tầng & kiểm tra hạn NĐ 44/2016/NĐ-CP
```

### Cấu trúc thư mục Backend (`home_repair/`)
```text
home_repair/
├── config/                        # Cấu hình dự án Django, PostGIS/GDAL, JWT, CORS, URL gốc
├── users/                         # Quản lý User, CustomerProfile, TechnicianProfile,
│   ├── management/commands/       # Lệnh seed_demo_data.py nạp dữ liệu mẫu TP. Đà Nẵng
│   ├── models.py                  # Mô hình người dùng & tọa độ không gian PointField(4326)
│   ├── permissions.py             # Phân quyền RBAC: IsAdminRole, IsTechnicianRole, IsCustomerRole
│   ├── serializers.py             # Kiểm tra dữ liệu đăng ký, hồ sơ, đổi mật khẩu
│   └── views.py                   # API Auth, Duyệt hồ sơ thợ, Yêu thích, Khóa tài khoản
├── pricing/                       # API CRUD Danh mục dịch vụ & Khung giá niêm yết
├── orders/                        # Vòng đời đơn hàng 5 bước, Hủy đơn có lý do, Kê khai giá,
│                                  # Phòng Chat trực tiếp & SSE Stream
├── matching/                      # Trái tim thuật toán điều phối
│   ├── models.py                  # Bảng AlgorithmWeightConfig (ràng buộc tổng w1..w4 = 1.0)
│   ├── services.py                # Lọc cứng PostGIS + MCDM + Bayesian S2 + Hạn thẻ ATĐ
│   ├── views.py                   # API /matching/recommend/ & /matching/auto-dispatch/
│   └── tests.py                   # Unit & API Tests cho thuật toán ghép cặp
└── reputation/                    # Quản lý Đánh giá sao & Khiếu nại tranh chấp
    ├── models.py                  # Bảng Review (1-1 với đơn) & Dispute
    ├── services.py                # Hàm suy giảm mũ theo thời gian (half_life_days = 90)
    ├── views.py                   # API tạo đánh giá, kiểm duyệt spam, phân xử khiếu nại
    └── tests.py                   # Unit Tests kiểm chứng suy giảm điểm uy tín theo thời gian
```

## 4.3. Hướng dẫn cài đặt

### Yêu cầu hệ thống
- **Python** $\ge 3.12$, **Node.js** $\ge 20.x$
- **PostgreSQL** $\ge 16$ đã cài đặt tiện ích mở rộng **PostGIS Bundle** (khởi tạo cơ sở dữ liệu tên `home_repair_db` và chạy `CREATE EXTENSION postgis;`)

### Các bước cài đặt và khởi chạy
```bash
# Bước 1: Di chuyển vào thư mục gốc dự án
cd DoAnTotNghiep

# Bước 2: Thiết lập môi trường ảo Python & cài đặt thư viện Backend
cd home_repair
python -m venv venv
.\venv\Scripts\activate
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers psycopg[binary]

# Bước 3: Áp dụng Migration lên PostgreSQL/PostGIS & nạp dữ liệu mẫu Đà Nẵng
python manage.py migrate
python manage.py seed_demo_data

# Bước 4: Cài đặt thư viện cho React Frontend
cd ../frontend
npm install

# Bước 5: Khởi động đồng thời cả Backend (port 8000) & Frontend (port 5173)
# Tại thư mục gốc, chạy tệp tự động hóa (Windows):
..\run_all.bat
```

## 4.4. Sprint Review

### 4.4.1. Sprint 1 Review — Nền tảng Xác thực, Phân quyền & Hồ sơ Pháp lý
- **Mục tiêu:** Thiết lập kiến trúc Django + PostGIS + React, hoàn thiện đăng ký/đăng nhập JWT, kiểm soát phân quyền RBAC và quy trình nộp/duyệt hồ sơ thợ 3 tầng.

| Mã US | Nội dung User Story | Kết quả | Ghi chú nghiệm thu |
| :---: | :--- | :---: | :--- |
| **US01** | Đăng ký tài khoản phân vai trò (Khách hàng / Thợ) | ✅ Done | Nối `POST /api/register/`, tự cấp JWT |
| **US02** | Đăng nhập, đổi mật khẩu & bảo vệ Route (`ProtectedRoute`) | ✅ Done | Chặn tài khoản bị khóa & khách vãng lai |
| **US03** | Khai báo chuyên môn & nộp giấy tờ pháp lý 3 tầng | ✅ Done | Quản lý CCCD, LLTP, Thẻ ATĐ hạn 24 tháng |
| **US04** | Bàn thẩm định Admin đối chiếu ảnh gốc & phê duyệt thợ | ✅ Done | Có phóng to ảnh gốc & chặn thẻ quá hạn |

### 4.4.2. Sprint 2 Review — Thuật toán PostGIS + MCDM & Điều phối Tự động
- **Mục tiêu:** Xây dựng module ghép cặp đa tiêu chí dưới 3 giây, bản đồ tọa độ Đà Nẵng và chế độ gọi thợ 1 chạm kiểu Grab.

| Mã US | Nội dung User Story | Kết quả | Ghi chú nghiệm thu |
| :---: | :--- | :---: | :--- |
| **US05** | Đăng yêu cầu sửa chữa kèm định vị GPS & Bản đồ Đà Nẵng | ✅ Done | Hiển thị bán kính quét 15 km trực quan |
| **US06** | Ghép cặp PostGIS + MCDM & Gọi thợ tự động 1 chạm | ✅ Done | Phản hồi $< 50\text{ ms}$, tính ETA di chuyển |
| **US07** | Thợ bật/tắt trạng thái rảnh & tự động khóa rảnh khi đang sửa | ✅ Done | Chống ghép chồng nhiều đơn cấp tốc |
| **US08** | Thợ chấp nhận hoặc từ chối đơn (cập nhật tỷ lệ nhận việc) | ✅ Done | Đồng bộ chỉ số $w_3$ tức thì |

### 4.4.3. Sprint 3 Review — Vòng đời Đơn hàng, Chat 2 chiều & Điểm Uy tín
- **Mục tiêu:** Hoàn thiện máy trạng thái đơn hàng 5 bước, phòng Chat trực tiếp, hủy đơn có lý do và tính điểm uy tín suy giảm theo thời gian.

| Mã US | Nội dung User Story | Kết quả | Ghi chú nghiệm thu |
| :---: | :--- | :---: | :--- |
| **US09** | Chat trực tiếp 2 chiều giữa Khách và Thợ (kèm ảnh hiện trường) | ✅ Done | Polling đồng bộ tin nhắn thời gian thực |
| **US10** | Nghiệm thu bảo hành 30 ngày, hủy đơn có lý do & kê khai vượt giá | ✅ Done | Sinh mã bảo hành điện tử `RD-BH-...` |
| **US11** | Tính điểm uy tín suy giảm mũ ($T_{1/2}=90$ ngày) & làm trơn Bayes | ✅ Done | Công bằng giữa thợ kỳ cựu và thợ mới |

### 4.4.4. Sprint 4 Review — Quản trị SaaS, Trọng số Động & Hoàn thiện UX
- **Mục tiêu:** Xây dựng Admin Dashboard chuẩn SaaS, cấu hình trọng số $w_1..w_4$, xử lý tranh chấp, tìm thợ yêu thích và trợ lý AI.

| Mã US | Nội dung User Story | Kết quả | Ghi chú nghiệm thu |
| :---: | :--- | :---: | :--- |
| **US12** | Minh bạch khung giá niêm yết & CRUD danh mục dịch vụ | ✅ Done | Cảnh báo bắt buộc giải trình nếu vượt trần |
| **US13** | Cấu hình trọng số $w_1..w_4$ ràng buộc tổng bằng $1.0$ | ✅ Done | Kiểm tra chặt cả ở Client và Model `clean()` |
| **US14** | Báo cáo sự cố, phân xử khiếu nại & ẩn/xóa đánh giá spam | ✅ Done | Ẩn review xấu tự động tính lại điểm uy tín |

## 4.5. Kiểm thử

### 4.5.1. Kiểm thử tự động Backend (Unit & Integration Tests)
Hệ thống đã xây dựng bộ **8 bài kiểm thử tự động** chạy trực tiếp trên cơ sở dữ liệu kiểm thử không gian `test_home_repair_db` (PostgreSQL + PostGIS) thông qua lệnh:
```bash
python manage.py test orders matching reputation -v 2
```
**Kết quả thực thi:** `Ran 8 tests in 20.3s — OK (100% Pass)`:
1. `test_full_5_step_order_chat_and_favorites`: Kiểm chứng trọn vẹn luồng tạo đơn → lưu thợ yêu thích → nhận đơn → chat → thi công → hoàn thành → nghiệm thu kích hoạt bảo hành 30 ngày → chấm 5 sao.
2. `test_customer_cancel_order_requires_reason`: Kiểm chứng hủy đơn bỏ trống lý do bị từ chối `400 Bad Request`, nhập đủ lý do trả về `200 OK` và lưu `cancel_reason`.
3. `test_weight_constraint_validation`: Kiểm chứng tổng trọng số $\ne 1.0$ hoặc trọng số âm bị từ chối bởi `ValidationError`.
4. `test_recommend_technicians_filters_and_ranks_under_3_seconds`: Kiểm chứng PostGIS loại bỏ thợ chưa duyệt và thợ ngoài bán kính 15 km, xếp hạng đúng thứ tự điểm MCDM trong thời gian $< 3$ giây.
5. `test_auto_dispatch_assigns_best_available_worker`: Kiểm chứng API gọi thợ tự động kiểu Grab gán đúng thợ rảnh có điểm cao nhất, tạo đơn `accepted` kèm thời gian dự kiến `eta_minutes`.
6. `test_expired_electrical_safety_card_excludes_technician`: Kiểm chứng kỹ thuật viên có Thẻ An toàn điện quá hạn 24 tháng bị loại cứng khỏi danh sách đề xuất ngành Điện.
7. `test_bayesian_smoothing_ranks_veteran_above_zero_review_rookie`: Kiểm chứng làm trơn Bayes xếp thợ kỳ cựu (`4.95★`, `1.200` đánh giá) cao hơn thợ mới (`5.0★`, `0` đánh giá) ở cùng khoảng cách.
8. `test_time_decay_weights_recent_reviews_higher`: Kiểm chứng đánh giá 5 sao mới hôm nay có trọng số vượt trội so với đánh giá 1 sao cách đây 180 ngày, và khi Admin ẩn đánh giá vi phạm điểm uy tín lập tức phục hồi về `5.0`.

### 4.5.2. Test Cases chức năng & giao diện (Trích)
| Mã TC | Tên kịch bản kiểm thử | Kết quả mong đợi | Thực tế | Trạng thái |
| :---: | :--- | :--- | :---: | :---: |
| **TC01** | Đăng nhập hợp lệ theo từng vai trò | Cấp JWT, chuyển đúng trang Khách / Thợ / Admin | Khớp | ✅ Pass |
| **TC02** | Đăng nhập bằng tài khoản đã bị Admin khóa | Từ chối đăng nhập, hiển thị cảnh báo tài khoản bị khóa | Khớp | ✅ Pass |
| **TC03** | Khách vãng lai bấm *"Gọi thợ ngay"* | Chặn mở Radar, chuyển sang `/login?redirect=...` | Khớp | ✅ Pass |
| **TC04** | Gọi thợ tự động 1 chạm (Auto-Dispatch) | Quét Radar 3 bước, gán thợ rảnh `#1`, hiện ETA & nút Chat | Khớp | ✅ Pass |
| **TC05** | Thợ báo hoàn thành với giá vượt trần niêm yết | Cảnh báo vàng và bắt buộc nhập giải trình vật tư phát sinh | Khớp | ✅ Pass |
| **TC06** | Khách hủy đơn hàng nhưng bỏ trống lý do | Chặn hủy, báo lỗi yêu cầu nêu rõ lý do hủy đơn | Khớp | ✅ Pass |
| **TC07** | Admin kéo thanh trượt tổng $w_1..w_4 = 1.15$ | Hiện cảnh báo đỏ *"Cần bằng 100%"*, vô hiệu hóa nút Lưu | Khớp | ✅ Pass |
| **TC08** | Kiểm thử Responsive (1440px, 1024px, 390px) | 0 lỗi tràn ngang (`scrollWidth == clientWidth`), 0 lỗi JS | Khớp | ✅ Pass |

*Bảng 4.2. Tổng hợp kết quả kiểm thử chức năng (danh sách 20 Test Cases đầy đủ xem Phụ lục D)*

## 4.6. Link Repository
- **Thư mục mã nguồn dự án:** `DoAnTotNghiep/` (bao gồm `frontend/`, `home_repair/`, `run_all.bat`, `PROGRESS.md`, `KIEN_TRUC_HE_THONG.md`).
- **GitHub Repository:** *(Cập nhật đường dẫn kho lưu trữ GitHub chính thức của sinh viên khi nộp lưu chiểu).*

---

# CHƯƠNG 5: KẾT QUẢ VÀ DEMO

## 5.1. Kết quả đạt được
Đối chiếu với mục tiêu và phạm vi đề ra ban đầu, dự án đã hoàn thành trọn vẹn **100% các hạng mục cốt lõi và mở rộng**:

| Hạng mục đánh giá | Kế hoạch đặt ra | Kết quả thực tế đạt được | Đánh giá |
| :--- | :--- | :--- | :---: |
| **Tỷ lệ hoàn thành Product Backlog** | 14 User Stories cốt lõi | **20 / 20 User Stories (100%)** (bao gồm 6 tính năng mở rộng) | ✅ Vượt mức |
| **Xác thực JWT & Phân quyền RBAC** | 3 vai trò (Khách, Thợ, Admin) | Hoàn thành đầy đủ + khóa tài khoản + bảo vệ Route nghiêm ngặt | ✅ Hoàn thành |
| **Thuật toán Ghép cặp PostGIS + MCDM** | Lọc bán kính + 4 trọng số $< 3\text{s}$ | Phản hồi $< 0.1\text{s}$, tích hợp thêm Auto-Dispatch 1 chạm kiểu Grab & Bản đồ Đà Nẵng | ✅ Vượt mức |
| **Mô hình Uy tín & Hồ sơ Pháp lý** | Điểm uy tín Time-Decay | Kết hợp Time-Decay ($T_{1/2}=90$ ngày) + Làm trơn Bayes + Hồ sơ pháp lý 3 tầng (NĐ 44/2016) | ✅ Vượt mức |
| **Vòng đời Đơn hàng & Chat 2 chiều** | Đặt lịch, tiến độ, chat, đánh giá | Máy trạng thái 5 bước, Chat kèm ảnh, hủy đơn có lý do, giải trình vượt giá, BH điện tử 30 ngày | ✅ Hoàn thành |
| **Hệ thống Quản trị & Trợ lý AI** | Duyệt thợ, trọng số, khiếu nại | Giao diện Admin SaaS hiện đại (biểu đồ đường cong kép, vòng cung đồng tâm) + AI Chatbot Widget | ✅ Vượt mức |

*Bảng 5.1. Đối chiếu kết quả thực hiện so với kế hoạch đề ra*

## 5.2. Screenshots sản phẩm
*(Khi xuất báo cáo sang tệp Microsoft Word `.docx` để in ấn, chèn ảnh chụp thực tế từ trình duyệt vào các vị trí tương ứng sau)*:
1. **Hình 5.1:** Giao diện Trang chủ RADIX Đà Nẵng với khung tìm kiếm nhanh và bảng giá 6 danh mục niêm yết.
2. **Hình 5.2:** Giao diện Bản đồ tọa độ không gian PostGIS bán kính 15 km và danh sách xếp hạng điểm Matching.
3. **Hình 5.3:** Cửa sổ Radar Điều phối Tự động kiểu Grab và thẻ kết quả ghép thợ kèm ETA phút di chuyển.
4. **Hình 5.4:** Giao diện Theo dõi đơn hàng 5 bước, khung Chat trực tiếp hai chiều và Modal Hủy đơn nêu lý do.
5. **Hình 5.5:** Giao diện Dashboard Kỹ thuật viên và Bảng kiểm Hồ sơ thẩm định pháp lý 3 tầng.
6. **Hình 5.6:** Giao diện Bảng điều khiển Quản trị SaaS (`AdminDashboard`), Bàn đối chiếu giấy tờ gốc và Thanh trượt cấu hình trọng số $w_1..w_4$.

## 5.3. Hướng dẫn sử dụng
1. **Dành cho Khách hàng:**
   - Truy cập `http://localhost:5173`, đăng nhập bằng tài khoản khách hàng (ví dụ: `quochuy` / `password123`).
   - Tại Trang chủ hoặc mục **Đăng yêu cầu & Matching**, chọn dịch vụ cần sửa, bấm nút `GPS` (hoặc chọn quận trên bản đồ Đà Nẵng), xem khung giá tham khảo rồi bấm **`Gọi thợ ngay — Tự động ghép thợ gần nhất`** (hoặc tự chọn một kỹ thuật viên trong danh sách xếp hạng bên phải).
   - Bấm **`Chat với thợ`** để nhắn tin/gửi ảnh hiện trường; theo dõi tiến độ tại mục **Đơn hàng**, bấm **`Nghiệm thu & Kích hoạt Bảo hành`** khi thợ sửa xong để nhận mã bảo hành điện tử 30 ngày và chấm sao.
2. **Dành cho Thợ sửa chữa:**
   - Đăng nhập tài khoản kỹ thuật viên (`vantuan_tech` / `password123`), vào mục **Hồ sơ chuyên môn** để khai báo quận phụ trách và đính kèm đủ CCCD, Lý lịch tư pháp, Thẻ An toàn điện Nhóm 3.
   - Tại **Bàn làm việc Thợ**, bật công tắc **Đang sẵn sàng nhận đơn**, bấm **Chấp nhận đơn** → **Bắt đầu thực hiện** → **Báo hoàn thành & Nhập chi phí thực tế** (nhập giải trình vật tư nếu vượt trần giá niêm yết).
3. **Dành cho Quản trị viên (Admin):**
   - Đăng nhập tài khoản `admin` / `password123` để vào **Trung tâm Quản trị SaaS** (`/admin/dashboard`).
   - Mở **Duyệt hồ sơ thợ** để phóng to kiểm tra ảnh chụp giấy tờ gốc và phê duyệt; mở **Trọng số Matching** để tinh chỉnh $w_1..w_4$ cho từng dịch vụ; mở **Khiếu nại & Đánh giá** để phân xử tranh chấp hoặc ẩn bình luận spam.

## 5.4. Video Demo
- **Kịch bản Video Demo (3 – 5 phút):** Trình diễn khép kín 1 vòng đời thực tế trên cùng màn hình: *(1)* Khách hàng tại Hải Châu bấm gọi thợ tự động → Radar ghép thợ Nguyễn Văn Tuấn (cách `0.8 km`, điểm `97.8/100`) → *(2)* Hai bên nhắn tin Chat trực tiếp → *(3)* Chuyển sang vai trò Thợ cập nhật *Đang sửa* → *Hoàn thành* → *(4)* Khách nghiệm thu kích hoạt bảo hành 30 ngày & chấm 5 sao → *(5)* Chuyển sang Admin xem biến động KPI và tinh chỉnh trọng số $w_1..w_4$.
- **Đường dẫn lưu trữ Video:** *(Đính kèm link YouTube / Google Drive của buổi ghi hình demo khi nộp báo cáo).*

---

# CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 6.1. Kết luận
Qua quá trình nghiên cứu lý thuyết và triển khai thực nghiệm, đồ án **"Xây dựng hệ thống website kết nối dịch vụ tại nhà (RADIX Repair Platform)"** đã hoàn thành toàn bộ các mục tiêu khoa học và thực tiễn đề ra:
- Giải quyết trực diện bài toán thiếu minh bạch giá và khó kiểm chứng độ tin cậy trong lĩnh vực sửa chữa gia đình thông qua **khung giá tham khảo niêm yết**, **quy trình thẩm định hồ sơ pháp lý 3 tầng** (tuân thủ Nghị định 44/2016/NĐ-CP về Thẻ An toàn điện Nhóm 3) và **phiếu bảo hành điện tử 30 ngày**.
- Xây dựng thành công mô hình điều phối thông minh 2 pha: **Lọc cứng không gian địa lý qua PostgreSQL/PostGIS** kết hợp **Chấm điểm đa tiêu chí có trọng số (MCDM)** tùy biến theo từng nhóm ngành.
- Khắc phục được hiện tượng lệch điểm đánh giá ảo hoặc điểm cũ lỗi thời nhờ kết hợp **hàm suy giảm mũ theo thời gian (Exponential Time Decay)** với **làm trơn Bayes (Bayesian Rating Smoothing)**.
- Kiến trúc tách biệt hoàn toàn giữa **React 19 SPA** và **Django 6 REST Framework** giúp hệ thống vận hành mượt mà, phản hồi nhanh, dễ bảo trì và vượt qua 100% các bài kiểm thử tự động.

## 6.2. Hạn chế
Bên cạnh những kết quả đạt được, hệ thống vẫn còn một số giới hạn trong phạm vi thời gian thực hiện đồ án:
- Khoảng cách địa lý hiện được tính theo khoảng cách mặt cầu PostGIS giữa hai tọa độ (đường chim bay chuẩn xác theo bán kính), chưa tích hợp dữ liệu mật độ kẹt xe theo từng tuyến đường giao thông thực tế giờ cao điểm.
- Chức năng thanh toán mới dừng ở đối soát nghiệm thu hóa đơn điện tử, chưa tích hợp cổng thanh toán trực tuyến trung gian (Escrow tạm giữ tiền qua VNPay / MoMo / VietQR).
- Kênh trao đổi tin nhắn hiện đồng bộ qua cơ chế HTTP Polling / SSE ngắn hạn, chưa chuyển sang cụm máy chủ WebSocket phân tán (Django Channels + Redis) cho quy mô hàng chục nghìn kết nối đồng thời.

## 6.3. Hướng phát triển
Trong giai đoạn tiếp theo, hệ thống có thể được nâng cấp mở rộng theo các hướng giàu tiềm năng sau:
1. **Phát triển ứng dụng di động đa nền tảng (React Native / Flutter):** Tích hợp thông báo đẩy (Push Notification FCM) và theo dõi hành trình di chuyển của thợ trên bản đồ theo từng giây (Live GPS Tracking).
2. **Tích hợp thanh toán không tiền mặt & Ví ký quỹ (Escrow Wallet):** Kết nối VietQR, VNPay, MoMo giúp tạm giữ phí dịch vụ và chỉ giải ngân cho thợ sau khi khách hàng bấm nghiệm thu hài lòng.
3. **Ứng dụng Trí tuệ nhân tạo đa phương thức (Multimodal AI Vision):** Cho phép khách hàng chụp ảnh hoặc quay video ngắn thiết bị đang hỏng gửi vào Chatbot để mô hình AI tự động chẩn đoán sơ bộ nguyên nhân lỗi, gợi ý đúng danh mục và ước lượng sát chi phí vật tư trước khi gọi thợ.
4. **Mở rộng quy mô đa tỉnh thành:** Nhân rộng mô hình phân vùng không gian PostGIS từ TP. Đà Nẵng ra Hà Nội, TP. Hồ Chí Minh, Huế và Cần Thơ.

## 6.4. Bài học kinh nghiệm
- **Phân tích nghiệp vụ gắn liền pháp lý thực tế:** Khi xây dựng phần mềm dịch vụ đời thực, việc tìm hiểu kỹ các quy định chuyên ngành (như thời hạn 24 tháng của Thẻ An toàn lao động Nhóm 3 hay quy trình kiểm soát vượt trần báo giá) giúp sản phẩm có chiều sâu thuyết phục hơn hẳn một ứng dụng CRUD thông thường.
- **Tách biệt tầng thuật toán khỏi tầng giao diện/API:** Thiết kế các hàm tính điểm độc lập trong `services.py` giúp việc viết Unit Test kiểm chứng các ca biên (thợ mới 0 đánh giá, thẻ hết hạn, tổng trọng số lệch 1.0) diễn ra cực kỳ nhanh chóng và chính xác.
- **Thiết kế hướng trải nghiệm người dùng:** Kết hợp song song hai luồng *Gọi thợ tự động 1 chạm* (cho người cần gấp) và *Tự chọn từ bảng xếp hạng / Thợ yêu thích* (cho người muốn chọn thợ quen) giúp tối ưu tỷ lệ chuyển đổi cho mọi nhóm khách hàng.

---

# TÀI LIỆU THAM KHẢO
1. Django Software Foundation (2026), *Django 6.1 & GeoDjango Spatial Database Documentation*, https://docs.djangoproject.com/en/6.1/ref/contrib/gis/
2. Encode OSS (2025), *Django REST Framework Official Guide*, https://www.django-rest-framework.org/
3. PostGIS Project Steering Committee (2025), *PostGIS 3.4 Spatial and Geographic Objects for PostgreSQL Manual*, https://postgis.net/documentation/
4. Meta Open Source (2025), *React 19 Documentation*, https://react.dev/
5. Chính phủ nước CHXHCN Việt Nam (2016), *Nghị định số 44/2016/NĐ-CP quy định chi tiết một số điều của Luật An toàn, vệ sinh lao động về hoạt động kiểm định kỹ thuật an toàn, huấn luyện an toàn, vệ sinh lao động*.
6. Hwang, C. L., & Yoon, K. (1981), *Multiple Attribute Decision Making: Methods and Applications*, Springer-Verlag, Berlin.
7. Schwaber, K., & Sutherland, J. (2020), *The Scrum Guide — The Definitive Guide to Scrum*, https://scrumguides.org/

---

# PHỤ LỤC

## Phụ lục A. Product Backlog đầy đủ
| ID | Nhóm | User Story | Độ ưu tiên | Story Points | Sprint | Trạng thái |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| **US01** | Auth | Là khách hàng/thợ, tôi muốn đăng ký tài khoản mới để tham gia nền tảng | Must | 3 | 1 | Done |
| **US02** | Auth | Là người dùng, tôi muốn đăng nhập JWT và được điều hướng đúng vai trò | Must | 2 | 1 | Done |
| **US03** | Worker | Là thợ, tôi muốn nộp hồ sơ chuyên môn và giấy tờ pháp lý 3 tầng để xét duyệt | Must | 5 | 1 | Done |
| **US04** | Admin | Là admin, tôi muốn phóng to đối chiếu giấy tờ gốc và duyệt/từ chối hồ sơ thợ | Must | 3 | 1 | Done |
| **US05** | Client | Là khách hàng, tôi muốn đăng yêu cầu sửa chữa kèm vị trí GPS Đà Nẵng | Must | 5 | 2 | Done |
| **US06** | System | Là hệ thống, tôi muốn lọc PostGIS và xếp hạng thợ theo thuật toán MCDM | Must | 8 | 2 | Done |
| **US07** | Worker | Là thợ, tôi muốn bật/tắt trạng thái rảnh (và tự bận khi đang sửa ca khác) | Must | 3 | 2 | Done |
| **US08** | Worker | Là thợ, tôi muốn chấp nhận hoặc từ chối đơn hàng được đề xuất | Must | 3 | 2 | Done |
| **US09** | Chat | Là khách hàng và thợ, tôi muốn chat trực tiếp và gửi ảnh hiện trường | Should | 5 | 3 | Done |
| **US10** | Client | Là khách hàng, tôi muốn nghiệm thu kích hoạt bảo hành 30 ngày & chấm sao | Must | 3 | 3 | Done |
| **US11** | System | Là hệ thống, tôi muốn tính điểm uy tín suy giảm theo thời gian & làm trơn Bayes | Must | 8 | 3 | Done |
| **US12** | Pricing | Là khách hàng, tôi muốn xem trước khung giá tham khảo niêm yết từng dịch vụ | Should | 5 | 4 | Done |
| **US13** | Admin | Là admin, tôi muốn cấu hình trọng số $w_1..w_4$ ($\sum w_i = 1.0$) theo dịch vụ | Should | 5 | 4 | Done |
| **US14** | Admin | Là admin, tôi muốn phân xử khiếu nại và ẩn/xóa đánh giá gian lận | Should | 5 | 4 | Done |
| **US15** | Client | Là khách hàng, tôi muốn bấm 1 chạm gọi thợ tự động kiểu Grab (Auto-Dispatch) | Should | 5 | 2 | Done |
| **US16** | Client | Là khách hàng, tôi muốn tìm thợ theo tên và lưu danh sách Thợ yêu thích | Could | 3 | 3 | Done |
| **US17** | Client | Là khách hàng, tôi muốn hủy đơn trước khi sửa và bắt buộc nêu rõ lý do hủy | Must | 3 | 3 | Done |
| **US18** | Worker | Là thợ, tôi phải kê khai giải trình vật tư nếu báo giá thực tế vượt trần niêm yết | Must | 3 | 3 | Done |
| **US19** | Admin | Là admin, tôi muốn quản lý khóa/mở khóa người dùng và xem biểu đồ KPI SaaS | Should | 5 | 4 | Done |
| **US20** | AI | Là người dùng, tôi muốn hỏi nhanh giá cả & cách đặt lịch qua Trợ lý ảo AI | Could | 3 | 4 | Done |

---

## Phụ lục B. Sprint Backlog các Sprint
- **Sprint 1 (21 Points — Tuần 4–6):** Hoàn thành `US01`, `US02`, `US03`, `US04`, khởi tạo CSDL `home_repair_db` (PostGIS), xây dựng `AuthContext`, `ProtectedRoute`, `WorkerProfileReg` và `WorkerApprovals`.
- **Sprint 2 (24 Points — Tuần 7–9):** Hoàn thành `US05`, `US06`, `US07`, `US08`, `US15`, cài đặt `recommend_technicians` trên PostGIS, `AutoDispatchOrderView`, `DaNangDispatchMap` và `AutoDispatchModal`.
- **Sprint 3 (25 Points — Tuần 10–12):** Hoàn thành `US09`, `US10`, `US11`, `US16`, `US17`, `US18`, xây dựng máy trạng thái `RepairOrderViewSet`, `DirectChatModal`, `recalculate_technician_reputation` và lưu thợ yêu thích.
- **Sprint 4 (15 Points — Tuần 13–14):** Hoàn thành `US12`, `US13`, `US14`, `US19`, `US20`, hoàn thiện `AdminLayout` + `AdminDashboard`, `AlgorithmConfig`, `DisputeReviewMgmt`, `AIChatWidget` và bộ kiểm thử tự động.

---

## Phụ lục C. API Documentation chi tiết (Các Endpoint tiêu biểu)

### 1. Điều phối ghép thợ tự động (`POST /api/matching/auto-dispatch/`)
- **Headers:** `Authorization: Bearer <access_token>`
- **Request Body:**
```json
{
  "category_code": "electric",
  "latitude": 16.0544,
  "longitude": 108.2022,
  "customer_address": "Đường Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng",
  "description": "Nhảy cầu dao tổng tầng 2, mất điện ổ cắm phòng khách",
  "urgency": "immediate"
}
```
- **Response (`201 Created`):**
```json
{
  "order": {
    "id": "b6d9f1a4-7a3e-4c12-9d0a-51c2f9e0a111",
    "order_number": "RDX-4821",
    "status": "accepted",
    "estimated_price": "150.000 đ - 450.000 đ",
    "technician_name": "Nguyễn Văn Tuấn"
  },
  "matched_technician": {
    "id": "9f12c3a0-...",
    "full_name": "Nguyễn Văn Tuấn",
    "distance_km": 0.85,
    "matching_score": 97.4,
    "eta_minutes": 8
  },
  "weights_used": { "w1": 0.35, "w2": 0.3, "w3": 0.2, "w4": 0.15, "max_radius_km": 15.0 }
}
```

### 2. Cập nhật trọng số thuật toán (`PUT /api/matching/weights/<category_code>/`)
- **Headers:** `Authorization: Bearer <admin_access_token>`
- **Request Body:**
```json
{
  "w1_distance": 0.40,
  "w2_reputation": 0.30,
  "w3_acceptance": 0.15,
  "w4_availability": 0.15
}
```
- **Response (`200 OK` / `400 Bad Request` nếu tổng $\ne 1.0$).**

### 3. Khách hàng hủy đơn hàng (`POST /api/orders/<order_id>/cancel/`)
- **Request Body:**
```json
{
  "cancel_reason": "Gia đình đã tự bật lại aptomat phụ nên không cần thợ nữa."
}
```
- **Response (`200 OK`):** Chuyển `status = "cancelled"`, lưu `cancel_reason`, `cancelled_at` và ghi tin nhắn thông báo hệ thống cho kỹ thuật viên.

---

## Phụ lục D. Test Cases chi tiết
| Mã TC | Phân hệ | Kịch bản kiểm thử | Đầu vào / Thao tác | Kết quả mong đợi | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **TC01** | Auth | Đăng ký tài khoản Khách hàng mới | Họ tên, email mới, SĐT, mật khẩu $\ge 8$ ký tự | Tạo User + `CustomerProfile`, trả về JWT `201` | ✅ Pass |
| **TC02** | Auth | Đăng ký trùng Email đã tồn tại | Nhập email `quochuy@gmail.com` | Trả lỗi `400`: *"Email này đã được sử dụng"* | ✅ Pass |
| **TC03** | Auth | Đăng nhập tài khoản bị khóa | Admin khóa user → User đăng nhập lại | Chặn truy cập, thông báo tài khoản bị tạm khóa | ✅ Pass |
| **TC04** | RBAC | Khách vãng lai bấm Gọi thợ / Đặt lịch | Chuyển vai trò `Vãng lai`, bấm *Gọi thợ ngay* | Chuyển hướng sang `/login?redirect=...`, không tạo đơn | ✅ Pass |
| **TC05** | RBAC | Khách hàng truy cập đường dẫn `/admin/dashboard` | Đăng nhập `customer`, gõ URL `/admin/dashboard` | `ProtectedRoute` chặn và đưa về trang chủ `/` | ✅ Pass |
| **TC06** | Worker | Nộp hồ sơ ngành Điện thiếu Thẻ An toàn điện | Chọn *Sửa điện*, xóa Thẻ ATĐ, bấm Lưu | Cảnh báo bắt buộc theo NĐ 44/2016/NĐ-CP, chặn gửi | ✅ Pass |
| **TC07** | Admin | Phê duyệt hồ sơ có Thẻ ATĐ quá hạn 24 tháng | Thợ có `expiryDate = 2024-01-01`, Admin bấm Duyệt | Khóa duyệt, báo lỗi thẻ quá hạn yêu cầu từ chối | ✅ Pass |
| **TC08** | Matching | Lọc cứng PostGIS ngoài bán kính 15 km | Thợ ở tọa độ TP.HCM (`10.77, 106.70`), khách ở Đà Nẵng | Thợ ngoài bán kính bị loại hoàn toàn khỏi kết quả | ✅ Pass |
| **TC09** | Matching | Làm trơn Bayes giữa thợ kỳ cựu và thợ mới | Thợ A (`4.95★`, 1200 đơn) vs Thợ B (`5.0★`, 0 đơn) cùng vị trí | Điểm Matching của Thợ A cao hơn Thợ B | ✅ Pass |
| **TC10** | Matching | Điều phối tự động 1 chạm (Auto-Dispatch) | Khách bấm *Gọi thợ ngay* ngành Điện tại Hải Châu | Gán ngay thợ rảnh điểm `#1`, đơn ở trạng thái `accepted` | ✅ Pass |
| **TC11** | Order | Tự động khóa trạng thái rảnh khi đang thi công | Thợ bấm *Bắt đầu thực hiện (`in_progress`)* | `is_available` tự chuyển `False`, không bị ghép chồng đơn | ✅ Pass |
| **TC12** | Order | Kiểm soát kê khai khi giá thực tế vượt trần | Nhập `finalPrice = 650.000 đ` ($> 450.000\text{ đ}$), trống ghi chú | Báo lỗi `400`, bắt buộc nhập giải trình vật tư phát sinh | ✅ Pass |
| **TC13** | Order | Hủy đơn hàng thiếu lý do | Khách bấm *Hủy đơn*, chọn Lý do khác nhưng để trống | Chặn hủy (`400`), yêu cầu nhập lý do tối thiểu 5 ký tự | ✅ Pass |
| **TC14** | Order | Hủy đơn hàng hợp lệ ở trạng thái `accepted` | Chọn lý do có sẵn & xác nhận hủy | Đơn sang `cancelled`, hiển thị lý do bên cả Khách & Thợ | ✅ Pass |
| **TC15** | Order | Cô lập đơn hàng theo chủ sở hữu | Đăng nhập `quochuy`, mở `/my-orders` | Chỉ hiển thị đơn của `quochuy`, không lộ đơn khách khác | ✅ Pass |
| **TC16** | Chat | Nhắn tin trực tiếp 2 chiều Khách ↔ Thợ | Khách gửi tin nhắn + ảnh hiện trường, Thợ mở hộp chat | Tin nhắn đồng bộ đúng căn lề vai trò và lưu vào DB | ✅ Pass |
| **TC17** | Warranty | Nghiệm thu nhanh kích hoạt bảo hành 30 ngày | Bấm *Nghiệm thu nhanh (Đánh giá sau)* trên đơn `completed` | Đơn sang `finished`, cấp mã `RD-BH-...`, cho đánh giá sau | ✅ Pass |
| **TC18** | Reputation | Suy giảm điểm uy tín theo thời gian | 1 đánh giá `1★` (180 ngày trước) + 1 đánh giá `5★` (hôm nay) | Điểm uy tín đạt `> 4.0` (ưu tiên chất lượng gần nhất) | ✅ Pass |
| **TC19** | Admin | Ẩn đánh giá spam/xúc phạm | Admin bấm *Ẩn đánh giá* `1★` vi phạm | Đánh giá bị ẩn, điểm uy tín thợ tự động tính lại lên `5.0` | ✅ Pass |
| **TC20** | Admin | Kiểm tra ràng buộc tổng trọng số MCDM | Nhập $w_1=0.5, w_2=0.3, w_3=0.2, w_4=0.2$ ($\sum = 1.2$) | Server ném `ValidationError`, Client khóa nút Lưu cấu hình | ✅ Pass |
