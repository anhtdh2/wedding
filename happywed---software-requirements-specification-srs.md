# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)

## DỰ ÁN: HAPPYWED — NỀN TẢNG THIỆP CƯỚI ONLINE NGHỆ THUẬT & CÁ NHÂN HÓA

* **Codename:** `happywed`
* **Phiên bản tài liệu:** 1.0.0 (Full Scope Blueprint)
* **Mục đích:** Tài liệu tham chiếu chuẩn xuyên suốt cho UI/UX, Frontend (FE), Backend (BE) và làm đầu vào trực tiếp để thiết lập cấu trúc dự án trên Antigravity.
* **Quy ước phân pha (Phasing Tags):**
  * `[P1 - MVP]`: Bắt buộc xây dựng ở giai đoạn 1 (B2C DIY + B2C Bespoke + Astrology Recommendation + Manual QR Admin).
  * `[P2 - Growth]`: Giai đoạn 2 (B2B Partner Portal, White-label, Automated VietQR Webhook, Advanced Analytics).
  * `[P3 - Ecosystem]`: Giai đoạn 3 (Digital Memory Book / Live Photo Wall, AI Love Story, Print-on-Demand QR sync).

---

## 1. TỔNG QUAN DỰ ÁN (PROJECT OVERVIEW)

### 1.1. Tầm nhìn & Định vị

`happywed` là nền tảng tạo và quản trị thiệp cưới kỹ thuật số (Digital Wedding Hub) tại thị trường Việt Nam, định vị vượt trội nhờ:

1. **High-Art UI/UX:** Biến thiệp cưới từ trang liệt kê thông tin thành trải nghiệm kể chuyện tương tác (Scrollytelling, Editorial Magazine, Interactive Exhibition).
2. **Cá nhân hóa theo Chiêm tinh & Ngũ hành:** Tự động phân tích ngày sinh của Cô dâu & Chú rể để tính toán Cung Hoàng Đạo (4 Nguyên tố) và Can Chi – Ngũ Hành, từ đó đề xuất Concept nghệ thuật, bảng màu và họa tiết tương ứng.
3. **Đa phân khúc trên một Core Engine:** Phục vụ đồng thời khách hàng tự làm (B2C DIY), khách hàng thiết kế độc bản (B2C Couture/Bespoke) và đối tác Studio/Wedding Planner (B2B).

### 1.2. Phân nhóm Người dùng (User Personas)

1. **Guest (Khách mời):** Người nhận link thiệp qua Zalo/Messenger. Không cần đăng nhập. Yêu cầu tải siêu nhanh trên mobile, trải nghiệm mượt mà, dễ xác nhận tham dự (RSVP) và mừng cưới qua VietQR.
2. **Couple (Cô dâu / Chú rể - B2C):** Người tạo, tùy chỉnh nội dung thiệp, quản lý danh sách khách mời, theo dõi RSVP và thanh toán nâng cấp gói.
3. **Partner / Studio (Đại lý - B2B) `[P2]`:** Studio ảnh cưới, Wedding Planner tạo hàng loạt thiệp cho khách hàng dưới thương hiệu riêng.
4. **Super Admin:** Đội ngũ vận hành `happywed`, quản lý hệ thống, cấu hình mã QR nhận tiền, duyệt đơn thanh toán thủ công, quản trị kho Template/Theme và kiểm duyệt nội dung.

---

## 2. KIẾN TRÚC HỆ THỐNG & TECH STACK (SYSTEM ARCHITECTURE)

### 2.1. Tech Stack tối ưu (Recommended Stack)

Hệ thống sử dụng kiến trúc **Monorepo Fullstack TypeScript** để đồng bộ kiểu dữ liệu (End-to-End Type Safety), tối ưu SEO/OpenGraph cho Zalo & Messenger, và tăng tốc độ phát triển:

| Thành phần | Công nghệ lựa chọn | Lý do lựa chọn |
| :--- | :--- | :--- |
| **Monorepo Manager** | **Turborepo + pnpm** | Tách biệt rõ `apps` và `packages` (đặc biệt tách `packages/themes` và `packages/astrology`), build nhanh, dễ mở rộng. |
| **Web Framework (FE + BE)** | **Next.js 15 (App Router) + TypeScript** | SSR/ISR tối ưu hoàn hảo cho thẻ OpenGraph (thumbnail/title khi gửi link qua Zalo), API Route Handlers & Server Actions gọn nhẹ. |
| **Styling & UI** | **Tailwind CSS v4 + Radix UI / Shadcn UI** | Tốc độ dựng UI nhanh cho Dashboard/Builder; dễ quản lý Design Tokens (CSS Variables) cho từng Theme nghệ thuật. |
| **Animation & High-Art** | **GSAP (ScrollTrigger) + Framer Motion + Lenis** | Tạo hiệu ứng Scrollytelling mượt mà, hỗ trợ fallback cho thiết bị cấu hình yếu. |
| **Database & ORM** | **PostgreSQL + Prisma ORM** | Quan hệ dữ liệu chặt chẽ (Users, Weddings, Guests, Orders), hỗ trợ kiểu `JSONB` cực tốt cho cấu trúc dữ liệu thiệp động. |
| **Caching & Rate Limit** | **Redis (Upstash / Self-hosted)** | Cache dữ liệu thiệp public (giảm tải DB khi 500 khách mở cùng lúc), chống spam RSVP/Lời chúc. |
| **Media Storage & CDN** | **Cloudflare R2 + Sharp (Image Pipeline)** | Lưu ảnh cưới/nhạc nền không tốn phí egress; tự động nén WebP/AVIF và resize nhiều kích thước. |
| **Authentication** | **Auth.js (NextAuth v5)** | Hỗ trợ Google OAuth, Email/Password (Credentials), phân quyền Role-based (RBAC). |
| **Validation** | **Zod** | Validate dữ liệu đồng bộ giữa Form FE và API BE. |

### 2.2. Sơ đồ Kiến trúc Tổng quan

```text
[Khách mời (Zalo/Mobile)] ──▶ [Cloudflare CDN / Edge] ──▶ [Next.js App (ISR/SSR Public Invite)]
                                                                    │
[Cô dâu/Chú rể & Admin]  ──▶ [Next.js App (Builder & Admin)] ───────┼──▶ [API Layer (Next.js Route Handlers)]
                                                                    │           │
                                                           [Redis Cache]   [PostgreSQL (Prisma)]
                                                                                │
                                                           [Cloudflare R2 (Images/Audio/QR)]
```

---

## 3. YÊU CẦU CHỨC NĂNG (FUNCTIONAL REQUIREMENTS)

### 3.1. Phân hệ Khách mời (Public Invitation Experience) `[P1]`

1. **Dynamic Personalized URL:**
   * Hỗ trợ đường dẫn thân thiện: `happywed.vn/{slug}` (VD: `happywed.vn/minh-anh-tuan-kiet`).
   * Hỗ trợ cá nhân hóa tên khách qua Query Param hoặc Guest Code: `happywed.vn/minh-anh-tuan-kiet?g=anh-tuan-01`.
   * Khi mở link có tham số `g`, hệ thống truy xuất đúng danh xưng đã cấu hình (VD: *"Kính mời Anh Tuấn & Gia đình"*) hiển thị ngay màn hình mở đầu (Intro).
2. **Hỗ trợ 2 Lễ (Nhà Trai & Nhà Gái):**
   * Hỗ trợ 2 chế độ: **Thiệp gộp** (có tab/section chuyển đổi giữa Lễ Vu Quy và Lễ Thành Hôn) hoặc **Thiệp tách riêng** (nhân bản nhanh thành 2 link độc lập cho 2 nhà).
3. **Màn hình Mở đầu Tương tác (Interactive Opening):**
   * Hiệu ứng mở phong bì / chạm sáp niêm phong (Wax Seal) / mở màn sao (Star Map) theo từng Concept.
   * **Quy tắc âm thanh (Zalo-safe):** Hành động chạm để mở thiệp đồng thời đóng vai trò *User Gesture* kích hoạt phát nhạc nền (vượt qua chính sách chặn Autoplay của trình duyệt iOS/Zalo). Có nút bật/tắt nhạc nổi cố định.
4. **Các Section Nội dung chuẩn (Module hóa):**
   * `Hero`: Ảnh bìa, tên cặp đôi, ngày cưới, biểu tượng Cung/Ngũ hành.
   * `Countdown`: Đếm ngược thời gian thực đến giờ tổ chức.
   * `LoveStory`: Dòng thời gian kể chuyện tình yêu (Scrollytelling).
   * `EventInfo`: Chi tiết thời gian, địa điểm, nút mở trực tiếp Google Maps, nút "Thêm vào Lịch" (`.ics` / Google Calendar).
   * `Gallery`: Album ảnh cưới tối ưu tải lười (Lazy load), hỗ trợ xem Lightbox toàn màn hình.
   * `RSVP`: Form xác nhận tham dự (Tên, SĐT, Tham dự / Không tham dự / Chưa chắc chắn, Số người đi kèm, Chọn tiệc Nhà trai/Nhà gái, Ghi chú ăn chay/dị ứng).
   * `Guestbook`: Sổ lưu bút gửi lời chúc. Hiển thị realtime (hoặc chờ chủ tiệc duyệt nếu bật chế độ kiểm duyệt).
   * `WeddingGift (VietQR)`: Modal hiển thị mã QR mừng cưới riêng cho Nhà trai & Nhà gái, nút "Sao chép STK" và "Tải ảnh QR".

### 3.2. Phân hệ Chiêm tinh, Ngũ hành & Gợi ý Template (Astrology Engine) `[P1]`

1. **Input từ Cô dâu & Chú rể:**
   * Ngày tháng năm sinh Dương lịch (bắt buộc) của Cô dâu và Chú rể.
2. **Xử lý Thuật toán (`packages/astrology`):**
   * **Phương Tây:** Xác định 12 Cung Hoàng Đạo + Nguyên tố tương ứng (**Lửa, Đất, Khí, Nước**) của từng người.
   * **Á Đông:** Quy đổi sang lịch Âm -> Tính **Thiên Can – Địa Chi (12 Con Giáp)** -> Tính **Mệnh Ngũ Hành (Kim, Mộc, Thủy, Hỏa, Thổ)**.
   * **Phân tích Cặp đôi (Couple Synergy):** Tạo ra 1 bản tóm tắt ngắn mang tính nghệ thuật (VD: *"Sự giao thoa giữa Lửa (Sư Tử) & Nước (Song Ngư) — Cảm hứng ánh sáng & chuyển động mềm mại"*).
3. **Cơ chế Gợi ý Template (Recommendation Engine):**
   * Mỗi Template trong DB được gắn thẻ metadata: `elements[]` (Lửa/Đất/Khí/Nước), `nguHanh[]` (Kim/Mộc/Thủy/Hỏa/Thổ), `styleTags[]` (Editorial, Minimal, Neo-Traditional, Film, Exhibition).
   * Hệ thống chấm điểm độ phù hợp (Matching Score) dựa trên nguyên tố/mệnh của cặp đôi để đẩy các mẫu phù hợp nhất lên đầu kèm nhãn **"Gợi ý theo Cung & Mệnh của bạn"**.
   * Người dùng vẫn có quyền tự do xem và chọn bất kỳ mẫu High-Art nào khác ngoài danh sách gợi ý.

### 3.3. Phân hệ Cô dâu – Chú rể (Hybrid Builder & Dashboard) `[P1]`

1. **Cơ chế Builder: Hybrid (Structured Form + Section-based + Live Preview):**
   * **Không dùng kéo-thả tự do từng pixel** để bảo vệ tính nghệ thuật (Grid & Typography) của thiết kế High-Art.
   * **Bố cục 2 cột (Desktop):** Cột trái là Panel chỉnh sửa theo từng Section; Cột phải là Live Preview real-time có nút chuyển đổi nhanh giữa khung **Mobile (390x844)** và **Desktop**.
   * **Khả năng tùy biến:**
     * Bật/tắt (Toggle) từng Section (VD: ẩn mục Mừng cưới nếu không dùng).
     * Kéo thả sắp xếp lại thứ tự các Section (Drag-to-reorder).
     * Đổi bộ màu (Color Palette Preset đã được tinh chỉnh chuẩn thẩm mỹ theo Theme/Ngũ hành) và cặp Font chữ (Typography Pairing).
     * Tải ảnh lên kèm công cụ cắt ảnh (Cropper) theo đúng tỷ lệ khung hình của Theme.
     * Chọn nhạc nền từ thư viện hệ thống hoặc tải file MP3 cá nhân (giới hạn dung lượng).
2. **Quản lý Danh sách Khách mời (Guest Manager):**
   * Thêm khách thủ công hoặc Import file Excel/CSV.
   * Tự động sinh link cá nhân hóa cho từng khách, có nút **Copy Link** và **Copy mẫu tin nhắn mời cưới** để dán nhanh vào Zalo.
   * Thống kê trực quan: Tổng khách mời, Đã xác nhận đi, Không đi, Tổng số lượng người tham dự dự kiến (chốt bàn).
3. **Chế độ Bản nháp & Xuất bản (Draft & Publish):**
   * Người dùng có thể tạo và chỉnh sửa thoải mái ở trạng thái `DRAFT` (có watermark, giới hạn lượt xem thử).
   * Để xuất bản chính thức (gỡ watermark, mở khóa full tính năng theo gói), người dùng chuyển sang luồng **Thanh toán**.

### 3.4. Luồng Thanh toán Thủ công qua QR Admin `[P1]`

1. **Cấu hình phía Admin:**
   * Admin có trang cài đặt thanh toán cho phép: **Upload ảnh mã QR cá nhân**, nhập Tên ngân hàng, Số tài khoản, Chủ tài khoản, và cú pháp chuyển khoản mẫu (VD: `HW {ORDER_CODE}`).
2. **Luồng thanh toán phía Khách hàng:**
   * Khách chọn gói dịch vụ (VD: *Gói Signature*, *Gói Couture*, hoặc *Gói nâng cấp thêm thời hạn*) -> Hệ thống tạo `Order` ở trạng thái `PENDING` với mã đơn duy nhất (VD: `HW849201`).
   * Màn hình hiển thị ảnh QR Admin đã upload + Thông tin chuyển khoản + Nút sao chép nội dung chuyển khoản.
   * Khách chuyển khoản xong có thể **tải lên ảnh chụp biên lai (Proof of Payment)** (tùy chọn/bắt buộc theo cấu hình) và bấm **"Tôi đã chuyển khoản"** -> Đơn chuyển sang trạng thái `WAITING_VERIFY`.
3. **Luồng duyệt phía Admin:**
   * Admin nhận thông báo có đơn mới -> Kiểm tra biến động số dư tài khoản cá nhân & ảnh biên lai -> Bấm **Duyệt (Approve)** hoặc **Từ chối (Reject + ghi lý do)**.
   * Khi Approve: Hệ thống tự động nâng cấp gói cho thiệp (`PUBLISHED`), gỡ watermark, gửi email xác nhận cho khách.
   * *(Lưu ý mở rộng `[P2]`: Thiết kế bảng `Order` sẵn sàng để gắn Webhook SePay/PayOS tự động duyệt mà không cần đổi cấu trúc DB).*

### 3.5. Phân hệ Quản trị Hệ thống (Super Admin Portal) `[P1]`

* **Dashboard Tổng quan:** Doanh thu theo ngày/tháng, số thiệp mới tạo, số đơn chờ duyệt.
* **Quản lý Đơn hàng & Thanh toán:** Danh sách đơn hàng, xem ảnh bill, duyệt/từ chối đơn, cấu hình ảnh QR cá nhân của Admin.
* **Quản lý Kho Theme & Gói cước:** Bật/tắt Theme, gắn tag Cung/Ngũ hành cho Theme, cấu hình giá và quyền lợi của từng gói (số ảnh tối đa, thời hạn lưu trữ, tính năng mở khóa).
* **Quản lý Người dùng & Thiệp:** Tìm kiếm, hỗ trợ chỉnh sửa giúp khách (cho gói B2C Trọn gói/Couture), khóa thiệp vi phạm.

### 3.6. Phân hệ Mở rộng `[P2 & P3]`

* **Partner / B2B Portal `[P2]`:** Tài khoản đại lý có Dashboard riêng để quản lý hàng trăm thiệp của khách, mua gói Credit giá sỉ, bật chế độ White-label (gắn logo/footer của Studio, hỗ trợ subdomain `studio.happywed.vn`).
* **Digital Memory Book / Live Photo Wall `[P3]`:** Sau lễ cưới, link thiệp tự động (hoặc thủ công) chuyển sang chế độ Lưu giữ kỷ niệm; khách mời quét QR tại sảnh tiệc để upload ảnh chụp thực tế lên bức tường ảnh chung.

---

## 4. YÊU CẦU PHI CHỨC NĂNG & ĐẶC THÙ VIỆT NAM (NFR)

### 4.1. Tối ưu In-App Browser (Zalo & Messenger) — BẮT BUỘC

* **OpenGraph (OG Tags) động:** Mỗi đường dẫn thiệp (`/{slug}`) bắt buộc render SSR các thẻ `og:title`, `og:description`, `og:image` (tỷ lệ 1200x630px, dung lượng < 300KB, ảnh bìa cặp đôi) để khi dán vào Zalo/Messenger hiển thị đẹp và sắc nét.
* **Viewport Stability:** Sử dụng đơn vị `100dvh` (Dynamic Viewport Height) thay vì `100vh` để tránh lỗi giật khung hình khi thanh địa chỉ của Zalo/Safari ẩn hiện.
* **Audio Policy:** Tuyệt đối không dùng autoplay trực tiếp khi load trang; chỉ phát nhạc sau tương tác chạm đầu tiên của người dùng.

### 4.2. Hiệu năng & Tối ưu Media (Performance)

* **Tốc độ tải (Core Web Vitals):** Thời gian hiển thị nội dung đầu tiên (LCP) trên mạng 4G mobile phải **< 2.5 giây**.
* **Image Pipeline:** Mọi ảnh cưới tải lên (có thể nặng 10–20MB) đều được xử lý qua `Sharp` trước khi lưu lên Cloudflare R2:
  * Chuyển đổi sang định dạng `WebP` (chất lượng 80–85%).
  * Sinh tối thiểu 3 kích thước: `thumb` (400px), `mobile` (1080px), `desktop` (1920px).
* **Graceful Degradation (Fallback):** Tự động phát hiện thiết bị yếu (`navigator.hardwareConcurrency <= 4` hoặc `prefers-reduced-motion`) để giảm bớt các hiệu ứng nặng (parallax/blur/shader), đảm bảo không giật lag.

### 4.3. Bảo mật & Chống Spam

* **Rate Limiting (Redis):** Giới hạn số lần gửi RSVP và Lời chúc theo IP (VD: tối đa 5 lần / 10 phút) để tránh phá hoại.
* **Sanitization:** Lọc toàn bộ dữ liệu đầu vào (XSS protection) cho tên khách mời và lời chúc.
* **Phân quyền (RBAC):** Kiểm tra chặt chẽ quyền sở hữu (`wedding.userId === session.user.id`) tại mọi API chỉnh sửa.

---

## 5. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE SCHEMA — PRISMA)

Dưới đây là cấu trúc các bảng cốt lõi trên PostgreSQL (đã thiết kế sẵn sàng cho cả 3 Phase):

```prisma
enum UserRole {
  USER
  PARTNER      // [P2] Studio / Wedding Planner
  ADMIN
}

enum WeddingStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum OrderStatus {
  PENDING
  WAITING_VERIFY
  APPROVED
  REJECTED
}

enum RsvpStatus {
  ATTENDING
  NOT_ATTENDING
  MAYBE
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  passwordHash  String?
  name          String?
  phone         String?
  role          UserRole  @default(USER)
  partnerId     String?   // [P2] Liên kết nếu user thuộc đại lý
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  weddings      Wedding[]
  orders        Order[]
}

model Theme {
  id            String   @id @default(cuid())
  code          String   @unique // VD: "zodiac-water-01", "editorial-vogue-01"
  name          String
  category      String   // "ASTROLOGY", "NGU_HANH", "HIGH_ART"
  tier          String   // "STANDARD", "SIGNATURE", "COUTURE"
  previewImage  String
  demoUrl       String?
  // Metadata phục vụ Recommendation Engine
  elements      String[] // ["FIRE", "WATER", "AIR", "EARTH"]
  nguHanh       String[] // ["KIM", "MOC", "THUY", "HOA", "THO"]
  styleTags     String[] // ["EDITORIAL", "MINIMAL", "FILM", "NEO_TRADITIONAL"]
  defaultConfig Json     // Cấu hình màu sắc, font, thứ tự section mặc định
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())

  weddings      Wedding[]
}

model Wedding {
  id              String        @id @default(cuid())
  userId          String
  themeId         String
  slug            String        @unique
  status          WeddingStatus @default(DRAFT)
  packageTier     String        @default("FREE") // FREE, SIGNATURE, COUTURE
  expiresAt       DateTime?     // Null = Lưu vĩnh viễn

  // Thông tin cặp đôi & Chiêm tinh (Input gốc)
  groomName       String
  groomDob        DateTime?
  groomZodiac     String?       // Tính tự động: "LEO", "PISCES"...
  groomNguHanh    String?       // Tính tự động: "HOA", "THUY"...

  brideName       String
  brideDob        DateTime?
  brideZodiac     String?
  brideNguHanh    String?

  // Cấu trúc nội dung động của thiệp (JSONB)
  // Chứa: sectionOrder, enabledSections, colorPalette, fonts, musicUrl,
  // heroData, events (Nhà trai/Nhà gái), loveStory[], gallery[], vietQrData
  contentJson     Json

  // Cài đặt hiển thị
  ogImage         String?
  ogTitle         String?
  ogDescription   String?
  moderateWishes  Boolean       @default(false)
  viewCount       Int           @default(0)

  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  user            User          @relation(fields: [userId], references: [id])
  theme           Theme         @relation(fields: [themeId], references: [id])
  guests          Guest[]
  wishes          Wish[]
  orders          Order[]
  mediaAssets     MediaAsset[]
}

model Guest {
  id              String      @id @default(cuid())
  weddingId       String
  code            String      // Mã ngắn dùng trên URL ?g={code}
  name            String      // VD: "Anh Tuấn & Gia đình"
  phone           String?
  group           String?     // "NHÀ TRAI", "NHÀ GÁI", "BẠN BÈ"
  rsvpStatus      RsvpStatus?
  attendingCount  Int         @default(1)
  sideAttending   String?     // "GROOM", "BRIDE", "BOTH"
  note            String?
  openedAt        DateTime?   // Theo dõi khách đã mở thiệp hay chưa
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  wedding         Wedding     @relation(fields: [weddingId], references: [id], onDelete: Cascade)

  @@unique([weddingId, code])
}

model Wish {
  id          String   @id @default(cuid())
  weddingId   String
  guestName   String
  message     String
  isApproved  Boolean  @default(true)
  createdAt   DateTime @default(now())

  wedding     Wedding  @relation(fields: [weddingId], references: [id], onDelete: Cascade)
}

model Order {
  id            String      @id @default(cuid())
  orderCode     String      @unique // VD: "HW2026001"
  userId        String
  weddingId     String
  packageTier   String      // "SIGNATURE", "COUTURE"
  amount        Int         // VND
  status        OrderStatus @default(PENDING)
  proofImageUrl String?     // Ảnh chụp bill chuyển khoản của khách
  adminNote     String?
  approvedBy    String?
  approvedAt    DateTime?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  user          User        @relation(fields: [userId], references: [id])
  wedding       Wedding     @relation(fields: [weddingId], references: [id])
}

model PaymentConfig {
  id            String   @id @default("default")
  qrImageUrl    String   // Ảnh QR cá nhân do Admin upload
  bankName      String
  accountNumber String
  accountName   String
  transferNote  String   @default("HW {ORDER_CODE}")
  isActive      Boolean  @default(true)
  updatedAt     DateTime @updatedAt
}

model MediaAsset {
  id          String   @id @default(cuid())
  weddingId   String?
  userId      String
  type        String   // "IMAGE", "AUDIO", "QR_PROOF", "ADMIN_QR"
  originalUrl String
  webpUrl     String?
  thumbUrl    String?
  sizeBytes   Int
  createdAt   DateTime @default(now())

  wedding     Wedding? @relation(fields: [weddingId], references: [id], onDelete: SetNull)
}
```

---

## 6. ĐẶC TẢ API (API SPECIFICATION)

Tất cả API đặt dưới prefix `/api/v1/...`, trả về định dạng chuẩn `{ success: boolean, data?: T, error?: { code: string, message: string } }`.

### 6.1. Astrology & Theme Recommendation

* `POST /api/v1/astrology/analyze`: Nhận `{ groomDob, brideDob }` -> Trả về Cung hoàng đạo, Nguyên tố, Can Chi, Ngũ Hành của 2 người + Danh sách `Theme` gợi ý đã xếp hạng theo độ phù hợp.
* `GET /api/v1/themes`: Lấy danh sách Theme (hỗ trợ filter theo `category`, `element`, `nguHanh`, `tier`).

### 6.2. Wedding Builder & Management (Yêu cầu Auth)

* `POST /api/v1/weddings`: Khởi tạo thiệp mới từ 1 Theme đã chọn.
* `GET /api/v1/weddings`: Lấy danh sách thiệp của user hiện tại.
* `GET /api/v1/weddings/:id`: Lấy chi tiết cấu hình thiệp để nạp vào Builder.
* `PATCH /api/v1/weddings/:id`: Lưu thay đổi (Auto-save / Manual save) `contentJson`, `slug`, `ogImage`...
* `POST /api/v1/weddings/:id/duplicate`: Nhân bản thiệp (phục vụ tách riêng Nhà trai / Nhà gái).

### 6.3. Guest, RSVP & Wish

* `GET /api/v1/public/weddings/:slug`: API public trả về dữ liệu thiệp (có cache Redis) + thông tin cá nhân hóa nếu có `?g=code`.
* `POST /api/v1/weddings/:id/guests/import`: Import danh sách khách mời từ CSV/JSON (Auth).
* `POST /api/v1/public/weddings/:slug/rsvp`: Khách mời gửi xác nhận tham dự (Rate-limited).
* `POST /api/v1/public/weddings/:slug/wishes`: Khách mời gửi lời chúc (Rate-limited).
* `PATCH /api/v1/weddings/:id/wishes/:wishId`: Chủ tiệc duyệt/ẩn lời chúc (Auth).

### 6.4. Media Upload

* `POST /api/v1/media/upload`: Upload ảnh/nhạc -> Server xử lý nén WebP qua `Sharp` -> Đẩy lên Cloudflare R2 -> Trả về URLs (`webpUrl`, `thumbUrl`).

### 6.5. Orders & Manual QR Payment

* `GET /api/v1/payment-config`: Lấy thông tin & ảnh QR của Admin để hiển thị cho khách thanh toán.
* `POST /api/v1/orders`: Tạo đơn hàng nâng cấp gói cho thiệp.
* `PATCH /api/v1/orders/:id/proof`: Khách upload ảnh biên lai và xác nhận đã chuyển khoản (`WAITING_VERIFY`).
* `PUT /api/v1/admin/payment-config`: Admin cập nhật ảnh QR cá nhân & thông tin ngân hàng (Role: `ADMIN`).
* `PATCH /api/v1/admin/orders/:id/verify`: Admin duyệt (`APPROVED`) hoặc từ chối (`REJECTED`) đơn hàng (Role: `ADMIN`).

---

## 7. ĐẶC TẢ UI/UX & THEME ENGINE (THEME-AS-CODE)

### 7.1. Nguyên tắc "Theme-as-Code"

Để đạt chuẩn thẩm mỹ High-Art mà không bị vỡ giao diện:

* Mỗi Theme là một React Component độc lập nằm trong `packages/themes/src/templates/{theme-code}/`.
* Tất cả Theme đều nhận chung 1 Interface `WeddingThemeProps`:

  ```ts
  interface WeddingThemeProps {
    data: WeddingContentSchema; // Đã validate bằng Zod
    guest?: { name: string; code: string };
    isPreview?: boolean;        // Tắt các thao tác ghi DB khi đang xem thử trong Builder
  }
  ```
* **Color Palette & Typography:** Quản lý qua CSS Variables (`--hw-bg`, `--hw-primary`, `--hw-accent`, `--hw-font-display`, `--hw-font-body`) được inject tại wrapper gốc của Theme. Khi người dùng đổi bảng màu theo Ngũ hành/Cung, toàn bộ UI đổi màu đồng bộ mà không phá vỡ độ tương phản.

### 7.2. Quy chuẩn Responsive (Mobile-First)

* **Ưu tiên số 1:** Khung hình `375px – 430px` (iPhone / Android phổ biến mở qua Zalo).
* **Desktop View:** Hiển thị dạng *Editorial Centered Canvas* (khung nghệ thuật căn giữa kèm nền ambient mờ) hoặc *Full-bleed Art Layout* tùy Concept, đảm bảo không bị kéo giãn ảnh vỡ nét.

---

## 8. CẤU TRÚC THƯ MỤC MONOREPO (CHO ANTIGRAVITY)

Sử dụng cấu trúc này để Antigravity khởi tạo dự án chuẩn chỉnh ngay từ đầu:

```text
happywed/
├── package.json                  # Root workspaces config (pnpm)
├── turbo.json                    # Turborepo pipeline config
├── .env.example                  # Mẫu biến môi trường (DB, R2, Redis, Auth)
├── apps/
│   └── web/                      # Next.js 15 App Router (Fullstack Application)
│       ├── src/
│       │   ├── app/
│       │   │   ├── (marketing)/  # Landing page, Bảng giá, Kho mẫu, Công cụ xem Cung/Mệnh
│       │   │   ├── (auth)/       # Login, Register
│       │   │   ├── (dashboard)/  # Quản lý thiệp, Khách mời, RSVP, Thanh toán của Couple
│       │   │   ├── builder/[id]/ # Trình tạo thiệp Hybrid + Live Preview
│       │   │   ├── admin/        # Super Admin (Duyệt đơn, Upload QR, Quản lý Theme)
│       │   │   ├── [slug]/       # Trang thiệp cưới Public (SSR + Dynamic OG Tags)
│       │   │   └── api/v1/       # Toàn bộ REST API Route Handlers
│       │   ├── components/       # UI Components dùng riêng cho app web
│       │   ├── lib/              # Auth, R2 Uploader, Sharp Processor, Redis Client
│       │   └── hooks/            # Custom React hooks (Auto-save, Audio controller)
│       └── next.config.ts
└── packages/
    ├── database/                 # Prisma Schema, Migrations, Seed script (mẫu Theme & Admin)
    │   ├── prisma/
    │   │   ├── schema.prisma
    │   │   └── seed.ts
    │   └── src/index.ts
    ├── astrology/                # Engine tính 12 Cung, 4 Nguyên tố, Âm lịch, Can Chi, Ngũ Hành
    │   └── src/
    │       ├── zodiac.ts
    │       ├── lunar.ts          # Quy đổi Dương -> Âm lịch & Ngũ Hành
    │       └── matcher.ts        # Thuật toán chấm điểm gợi ý Template
    ├── themes/                   # Kho giao diện High-Art (Theme-as-Code)
    │   └── src/
    │       ├── registry.ts       # Map themeCode -> React Component
    │       ├── schema.ts         # Zod schema cho WeddingContentJson
    │       ├── shared/           # Các block dùng chung (RSVPModal, VietQRModal, AudioPlayer)
    │       └── templates/
    │           ├── zodiac-fire/
    │           ├── zodiac-water/
    │           ├── editorial-vogue/
    │           └── neo-traditional/
    └── ui/                       # Shared Design System (Shadcn/Radix components, Icons)
```

---

## 9. LỘ TRÌNH TRIỂN KHAI KỸ THUẬT (IMPLEMENTATION ROADMAP)

1. **Sprint 1 (Foundation):** Khởi tạo Monorepo trên Antigravity, setup PostgreSQL + Prisma Schema + Seed dữ liệu, xây dựng Auth và cấu hình Cloudflare R2 + Sharp image pipeline.
2. **Sprint 2 (Core Engines):** Hoàn thiện `packages/astrology` (tính Cung/Ngũ hành + Recommendation) và `packages/themes` với 2 mẫu High-Art đầu tiên làm chuẩn kiến trúc.
3. **Sprint 3 (Builder & Public View):** Xây dựng Hybrid Builder + Live Preview (Mobile/Desktop), trang Public `[slug]` tối ưu OG Tags/Zalo, luồng RSVP và Guestbook.
4. **Sprint 4 (Monetization & Admin):** Xây dựng luồng tạo Order, trang Admin upload QR cá nhân & duyệt thanh toán thủ công, kiểm thử tải và tối ưu tốc độ trên Zalo/Mobile thực tế.