# KẾ HOẠCH THỰC THI CHI TIẾT & THƯƠNG MẠI HÓA — HAPPYWED

* **Repository theo dõi:** `https://github.com/anhtdh2/wedding.git`
* **Tài liệu gốc:** [happywed---software-requirements-specification-srs.md](../happywed---software-requirements-specification-srs.md)
* **Mục tiêu:** Đưa HappyWed từ khung kiến trúc nền tảng (`v0.1.0`) đến **Sẵn sàng Thương mại (Commercial Go-Live `v1.0.0`)** cho giai đoạn `[P1 - MVP]`, đồng thời mở sẵn đường băng cho `[P2 - Growth]` và `[P3 - Ecosystem]`.

---

## 1. BỨC TRANH TỔNG THỂ & LỘ TRÌNH RELEASE

```mermaid
flowchart LR
    M0["M0: Foundation\nv0.1.0 (Done)"] --> M1["M1: Auth & Core DB\nv0.2.0 (Done)"]
    M1 --> M2["M2: Hybrid Builder & R2\nv0.3.0 (Done)"]
    M2 --> M3["M3: High-Art Themes & Guests\nv0.4.0 (Done)"]
    M3 --> M4["M4: Manual QR & Admin\nv0.5.0 (Done)"]
    M4 --> M5["M5: Zalo QA, Load & Go-Live\nv0.6.0 (Done), v1.0.0 (chờ QA máy thật)"]
    M5 --> P2["P2: B2B Partner & SePay/PayOS"]
    P2 --> P3["P3: Live Photo Wall & AI Story"]
```

### Đánh giá Baseline Hiện tại (`v0.1.0-foundation`)

| Hạng mục | Trạng thái | Ghi chú |
| :--- | :---: | :--- |
| Monorepo (`pnpm` + `Turborepo` + `TypeScript`) | Hoàn tất | Đã verify `typecheck` & `build` 0 lỗi |
| Database Schema & Seed (`@happywed/database`) | Hoàn tất | 8 bảng Prisma + seed Admin, QR config, 4 themes |
| Astrology & Matching Engine (`@happywed/astrology`) | Hoàn tất | 3/3 unit test pass (12 Cung, Âm lịch Tết, Ngũ Hành Nạp Âm) |
| Theme-as-Code Contract (`@happywed/themes`) | Khung chuẩn | Có Zod schema, CSS Tokens, Opening Zalo-safe, 4 template nền |
| Next.js 15 App & API `/api/v1` (`apps/web`) | Khung chuẩn | 19 routes & toàn bộ API handlers đã scaffold |
| UI tương tác đầy đủ + R2/DB thật + GSAP High-Art + Production QA | **Cần triển khai** | Nội dung chi tiết từ Milestone 1 → 5 bên dưới |

---

## 2. QUY TRÌNH QUẢN TRỊ GIT & ĐỊNH NGHĨA HOÀN THÀNH (DoD)

### 2.1. Chiến lược nhánh & Tag trên `anhtdh2/wedding`

* `main`: Luôn ở trạng thái build xanh, có thể deploy. Gắn tag sau mỗi Milestone (`v0.1.0`, `v0.2.0`, ..., `v1.0.0`).
* Nhánh tính năng: `feat/m1-auth-dashboard`, `feat/m2-hybrid-builder`, `feat/m3-high-art-themes`, `feat/m4-payment-admin`, `feat/m5-production-qa`.
* Chuẩn commit (**Conventional Commits**): `feat(builder): ...`, `fix(zalo): ...`, `perf(media): ...`, `chore(db): ...`, `docs: ...`.

### 2.2. Definition of Done (DoD) cho mọi Milestone

- [ ] `pnpm test` vượt qua 100%.
- [ ] `pnpm typecheck` 0 lỗi toàn Monorepo.
- [ ] `pnpm build` thành công không cảnh báo nghiêm trọng.
- [ ] Kiểm thử luồng E2E thực tế trên DB PostgreSQL + Redis thật (không dùng dữ liệu mock).
- [ ] Kiểm thử hiển thị trên màn hình Mobile (`390x844`) với thanh địa chỉ ẩn/hiện (`100dvh`).
- [ ] Merge vào `main`, tạo Git tag và cập nhật trạng thái checklist trong tài liệu này.

---

## 3. KẾ HOẠCH THỰC THI CHI TIẾT TỪNG MILESTONE

---

### MILESTONE 1: Xác thực, Database Thực & Couple Dashboard (`v0.2.0` — Tuần 1)

**Mục tiêu:** Mọi người dùng có thể đăng ký/đăng nhập, xem gợi ý Cung–Mệnh, khởi tạo thiệp lưu vào PostgreSQL thật và quản lý danh sách thiệp của mình.

#### Danh sách công việc (Work Breakdown)

1. **Khởi chạy & Xác minh Hạ tầng Local**
   - [x] Tạo `.env` từ `.env.example`, khởi chạy `docker compose up -d` (PostgreSQL 16 + Redis 7).
   - [x] Chạy `pnpm db:push && pnpm db:seed` và xác minh 4 themes + Super Admin + `PaymentConfig` trong Prisma Studio.
2. **Hoàn thiện Authentication & RBAC (`apps/web`)**
   - [x] Tạo API `POST /api/v1/auth/register` (validate email/password bằng Zod, hash `bcryptjs`, chống trùng email, gán role `USER`).
   - [x] Nâng cấp giao diện `/login` và `/register` kết nối trực tiếp NextAuth v5 (Email/Password + nút đăng nhập Google OAuth).
   - [x] Tạo `src/middleware.ts` bảo vệ route:
     - `/dashboard/*`, `/builder/*`: yêu cầu đã đăng nhập.
     - `/admin/*`: yêu cầu `role === "ADMIN"`.
   - [x] Thêm thanh điều hướng hiển thị trạng thái User + nút Đăng xuất.
3. **Couple Dashboard & Khởi tạo Thiệp (`(dashboard)`)**
   - [x] Kết nối `/dashboard` với `GET /api/v1/weddings`: hiển thị thẻ thiệp (ảnh bìa, slug, trạng thái `DRAFT`/`PUBLISHED`, gói hiện tại, số khách mời, số lời chúc).
   - [x] Luồng **Tạo thiệp mới (Onboarding Wizard 3 bước)**:
     1. Nhập tên & ngày sinh Cô dâu – Chú rể → gọi `POST /api/v1/astrology/analyze`.
     2. Hiển thị kết quả Cung Hoàng Đạo, Ngũ Hành, Couple Synergy + danh sách Theme xếp hạng có nhãn *"Gợi ý theo Cung & Mệnh của bạn"*.
     3. Chọn Theme (hoặc chọn tự do mẫu bất kỳ) → gọi `POST /api/v1/weddings` → chuyển thẳng vào `/builder/[id]`.
   - [x] Thêm nút **Nhân bản thiệp (Tách Nhà Trai / Nhà Gái)** gọi `POST /api/v1/weddings/:id/duplicate`.

**Tiêu chí nghiệm thu M1:** User mới đăng ký → nhập ngày sinh → nhận gợi ý Theme → tạo thiệp mới → thấy thiệp trong Dashboard → nhân bản thành 2 thiệp riêng cho 2 nhà, toàn bộ dữ liệu bền vững trong PostgreSQL.

---

### MILESTONE 2: Hybrid Builder Hoàn Chỉnh & Media Pipeline R2 + Sharp (`v0.3.0` — Tuần 2–3)

**Mục tiêu:** Cô dâu/Chú rể tự biên tập trọn vẹn 100% nội dung thiệp cưới với Live Preview tức thì và tải ảnh cưới dung lượng lớn mượt mà.

#### Danh sách công việc

1. **Kết nối Hybrid Builder với Dữ liệu Thật (`/builder/[id]`)**
   - [x] Server Component `/builder/[id]` load đúng bản ghi `Wedding` từ DB (kiểm tra quyền sở hữu `userId === session.user.id || ADMIN`).
   - [x] Tích hợp `useAutoSave` debounce 1.5s gọi `PATCH /api/v1/weddings/:id` + nút "Lưu ngay" + badge trạng thái (*Đang lưu... / Đã lưu / Lỗi lưu*).
   - [x] Hỗ trợ tùy chỉnh `slug` (kiểm tra trùng lặp real-time) và chuyển đổi chế độ 2 lễ (`COMBINED` / `GROOM_ONLY` / `BRIDE_ONLY`).
2. **Đầy đủ Panel Biên tập 8 Section (Structured Form)**
   - [x] **Kéo-thả sắp xếp thứ tự Section** (Drag-to-reorder bằng `@dnd-kit/core` + `@dnd-kit/sortable`) và bật/tắt từng Section.
   - [x] **Giao diện & Bảng màu:** Cho phép đổi giữa các **Color Palette Preset** tinh chỉnh theo Theme/Ngũ hành và **Typography Pairing** (giữ nguyên cấu trúc lưới High-Art).
   - [x] **Hero & OG Zalo:** Nhập tên, ngày cưới, tagline, upload ảnh bìa + tự sinh ảnh OG `1200x630`, xem trước thẻ Preview khi dán link vào Zalo.
   - [x] **Thông tin 2 Lễ (`eventInfo`):** Form cho Lễ Vu Quy & Lễ Thành Hôn (ngày dương, tự gợi ý ngày âm từ `@happywed/astrology`, giờ, địa điểm, link Google Maps).
   - [x] **Love Story:** Thêm/sửa/xóa/sắp xếp các mốc kỷ niệm kèm ảnh.
   - [x] **Gallery & Image Cropper:** Tích hợp công cụ cắt ảnh (`react-easy-crop`) đúng tỷ lệ khung hình của Theme (3:4, 4:5, 1:1) trước khi upload.
   - [x] **Âm nhạc:** Chọn nhạc từ thư viện MP3 hệ thống (seed 5–8 bản nhạc không bản quyền) upload MP3 cá nhân (≤ 10MB), hoặc chọn bài hát đám cưới phát từ video YouTube (`packages/themes/src/songs.ts`; mỗi mẫu có sẵn một bài).
   - [x] **VietQR Mừng cưới:** Cấu hình tài khoản Nhà Trai & Nhà Gái (tự động tạo hoặc upload ảnh mã VietQR).
3. **Cloudflare R2 + Sharp Image Pipeline**
   - [ ] *(Chủ dự án, khi go-live)* Tạo bucket Cloudflare R2 công khai và bucket riêng tư cho biên lai + Custom Domain CDN (`cdn.happywed.vn` hoặc R2 public dev URL).
   - [x] Kiểm thử `POST /api/v1/media/upload` với ảnh cưới thực tế 10–20MB: xác minh sinh đủ 3 cỡ WebP (`400px`, `1080px`, `1920px`) và OG JPEG (`1200x630`, < 300KB), lưu `MediaAsset` vào DB.
   - [x] Thêm giới hạn số lượng ảnh theo gói cước (Bản nháp 6 ảnh, Signature 30 ảnh, Couture 80 ảnh).

**Tiêu chí nghiệm thu M2:** Chỉnh sửa trọn bộ nội dung 1 thiệp cưới thực tế (ảnh cưới 15MB, nhạc nền, 2 lễ, QR mừng cưới), F5 không mất dữ liệu, Live Preview Mobile (`390x844`) & Desktop đồng bộ tức thì.

---

### MILESTONE 3: Nâng Tầm 4 Mẫu High-Art, Trải Nghiệm Public & Guest Manager (`v0.4.0` — Tuần 4–5)

**Mục tiêu:** Đạt chuẩn thẩm mỹ **High-Art** khác biệt thị trường và hoàn thiện toàn bộ vòng đời mời khách – RSVP – Sổ lưu bút.

#### Danh sách công việc

1. **Nâng cấp 4 Mẫu Theme-as-Code lên chuẩn High-Art (`packages/themes`)**
   - [x] **`editorial-vogue-01` (Atelier Blanc — Couture):** Bố cục bìa tạp chí Vogue/Kinfolk, typography serif tương phản cao, chuyển động khi cuộn bằng Framer Motion, màn mở phong bì giấy mỹ thuật.
   - [x] **`zodiac-fire-01` (Solstice Flame — Signature):** Cảm hứng ánh dương & vàng đồng, hiệu ứng chạm sáp niêm phong (Wax Seal) tương tác, ánh sáng gradient mềm & motion mượt.
   - [x] **`zodiac-water-01` (Lunar Tide — Signature):** Màn mở bản đồ sao (Star Map) tương tác theo cung cặp đôi, chuyển động lượn sóng mềm mại, bố cục điện ảnh tối giản.
   - [x] **`neo-traditional-01` (Son Sắt — Signature):** Tân cổ điển Đông Dương (son trầm & vàng kim), họa tiết vector sắc nét, trang trọng cho cả phụ huynh lẫn khách trẻ.
   - [x] Xác minh **Graceful Degradation**: tự tắt parallax/blur nặng khi `navigator.hardwareConcurrency <= 4` hoặc `prefers-reduced-motion`.
2. **Hoàn thiện Trang Public Invitation (`/[slug]`)**
   - [x] Chế độ **Watermark cho bản `DRAFT`** (banner mờ tinh tế + thông báo bản nháp, không index Google `robots: noindex` khi chưa `PUBLISHED`).
   - [x] Album **Gallery Lightbox** toàn màn hình hỗ trợ vuốt (swipe) trên Mobile.
   - [x] Nút **"Thêm vào Lịch"** sinh file `.ics` chuẩn (iOS/Apple Calendar) & link Google Calendar cho từng lễ.
   - [x] Cập nhật bộ đếm lượt xem (`viewCount` debounce theo Redis để tránh ghi DB liên tục).
   - [x] Xác minh luồng gửi RSVP & Sổ lưu bút (có chế độ kiểm duyệt lời chúc `moderateWishes`).
3. **Hệ thống Quản lý Khách mời & Chốt bàn (`/dashboard/weddings/[id]/guests`)**
   - [x] CRUD khách mời (Tên danh xưng, SĐT, Nhóm: Nhà Trai / Nhà Gái / Bạn bè).
   - [x] **Import CSV** (lưu từ Excel hoặc Google Sheets) kèm file mẫu tải về → gọi `POST /api/v1/weddings/:id/guests/import`.
   - [x] Sinh link cá nhân hóa `https://happywed.vn/{slug}?g={code}` cho từng khách + nút **Copy Link** + nút **Copy mẫu tin nhắn mời cưới Zalo** (có thể tùy chỉnh template tin nhắn).
   - [x] Bảng Dashboard thống kê trực quan: Tổng khách mời, Đã mở thiệp (`openedAt`), Xác nhận đi, Không đi, Chưa chắc, **Tổng số suất ăn dự kiến (chốt bàn)** phân theo Nhà Trai/Nhà Gái, danh sách ghi chú ăn chay/dị ứng + nút **Xuất Excel (.xlsx)** hai sheet và **Xuất CSV**.
   - [x] Tab **Quản lý Lời chúc**: duyệt/ẩn lời chúc (`PATCH /api/v1/weddings/:id/wishes/:wishId`).

**Tiêu chí nghiệm thu M3:** Mời thử 10 khách qua link `?g={code}`, kiểm tra lời chào đúng tên từng người, xác nhận RSVP cập nhật ngay vào bảng chốt bàn, trải nghiệm cuộn mượt 60fps trên điện thoại tầm trung.

---

### MILESTONE 4: Thanh Toán QR Thủ Công & Super Admin Portal (`v0.5.0` — Tuần 6)

**Mục tiêu:** Đóng kín luồng tạo doanh thu (Monetization) từ lúc khách bấm Xuất bản đến khi Admin duyệt đơn và thiệp lên sóng chính thức.

#### Danh sách công việc

1. **Luồng Thanh toán phía Khách hàng (`/dashboard/weddings/[id]/checkout` & `/dashboard/orders`)**
   - [x] Màn hình chọn gói (*Signature 299k* / *Couture 990k*, trừ tiền đã trả khi nâng cấp, thiệp thứ hai *149k*) so sánh rõ quyền lợi → bấm "Thanh toán ngay" → `POST /api/v1/orders` tạo mã `HWxxxxxx`.
   - [x] Hiển thị **Ảnh QR cá nhân của Admin** (lấy từ `GET /api/v1/payment-config`), tên ngân hàng, STK, Chủ TK, số tiền, nút **Copy STK** và **Copy nội dung chuyển khoản (`HW {ORDER_CODE}`)**.
   - [x] Khu vực **Upload ảnh chụp biên lai** (`POST /api/v1/media/upload` với `type=QR_PROOF`) + nút **"Tôi đã chuyển khoản"** → gọi `PATCH /api/v1/orders/:id/proof` chuyển sang `WAITING_VERIFY`.
   - [x] Trang lịch sử đơn hàng hiển thị trạng thái thời gian thực (`Chờ chuyển khoản` / `Đang chờ duyệt` / `Đã xuất bản` / `Bị từ chối + lý do`).
2. **Super Admin Portal (`/admin`)**
   - [x] **Admin Dashboard:** Thẻ KPI doanh thu hôm nay / tháng này, tổng số thiệp, số đơn `WAITING_VERIFY` đang chờ xử lý.
   - [x] **Quản lý Đơn hàng (`/admin/orders`):** Bảng lọc theo trạng thái, modal xem ảnh biên lai phóng to, đối chiếu mã `HWxxxxxx`, nút **Duyệt (Approve)** và **Từ chối (Reject + lý do)** kết nối `PATCH /api/v1/admin/orders/:id/verify`.
   - [x] **Thông báo đơn mới & Email xác nhận:** Tích hợp **Resend** (email transactional) + Telegram báo Admin ngay khi có đơn `WAITING_VERIFY` mới; tự gửi email xác nhận cho Couple ngay khi Approve.
   - [x] **Cấu hình QR Thanh toán (`/admin/payment-config`):** Form upload ảnh QR Admin lên R2 + chỉnh sửa Tên ngân hàng, STK, Chủ TK, cú pháp chuyển khoản (`PUT /api/v1/admin/payment-config`).
   - [x] **Quản lý Theme & Hỗ trợ Khách hàng (`/admin/themes`, `/admin/weddings`):** Bật/tắt Theme, chỉnh tag Cung/Ngũ hành/Tier; tìm kiếm thiệp của khách và mở Builder ở chế độ Admin hỗ trợ chỉnh sửa cho khách gói Couture, hoặc khóa thiệp (`ARCHIVED`) nếu vi phạm.

**Tiêu chí nghiệm thu M4:** Chạy trọn vẹn 1 giao dịch mẫu: Couple nâng cấp Signature → upload bill → Admin nhận thông báo → Admin bấm Approve → thiệp tự động chuyển `PUBLISHED`, gỡ watermark, xóa cache Redis và Couple nhận email chúc mừng.

---

### MILESTONE 5: Kiểm Thử Zalo/Mobile, Bảo Mật, Tối Ưu Hiệu Năng & Go-Live (`v1.0.0-launch` — Tuần 7–8)

> **Trạng thái:** phần kỹ thuật xong ở Đợt 5A (`v0.6.0`: 10 mẫu, trang chủ, giá mới) và Đợt 5B. Đợt 6 làm lại toàn bộ mỹ thuật và nâng kho lên 25 mẫu. Đợt 7A chia mẫu theo 21 dòng bố cục (mỗi dòng một component, mỗi mẫu là một preset trong `packages/themes/src/presets`), thêm 6 dòng mới và nâng kho lên 108 mẫu; ảnh xem trước tạo bằng `scripts/art/previews.mjs`. Việc còn lại nằm trong [danh sách trước khi mở bán](DEPLOYMENT_GUIDE.md#8-danh-sách-trước-khi-mở-bán).

**Mục tiêu:** Đảm bảo hệ thống chịu tải tốt trong ngày cưới thật, hiển thị hoàn hảo trên Zalo/Messenger và sẵn sàng nhận khách hàng trả tiền.

#### Danh sách công việc

1. **Zalo & Messenger In-App Browser QA Matrix (Bắt buộc)**
   - [ ] *(Chủ dự án, trên máy thật)* Test gửi link `happywed.vn/{slug}` và `happywed.vn/{slug}?g=anh-tuan` trên:
     - Zalo iOS (Safari WebKit), Zalo Android (Chrome WebView)
     - Messenger iOS & Android
     - Mobile Safari & Mobile Chrome
   - [ ] Kiểm tra thẻ OpenGraph (`og:title`, `og:description`, `og:image` 1200x630 < 300KB) hiển thị sắc nét, không bị cắt mặt cô dâu chú rể.
   - [ ] Kiểm tra không giật khung khi thanh địa chỉ ẩn/hiện (`100dvh`), chạm mở thiệp phát nhạc ngay trên iOS, nút tải ảnh QR mừng cưới hoạt động trơn tru.
2. **Hiệu năng & Kiểm thử Tải (Performance & Stress Test)**
   - [ ] Đo **Core Web Vitals (Mobile 4G)**: đảm bảo **LCP < 2.5s**, CLS < 0.1, INP < 200ms.
   - [x] Kiểm thử tải (`node scripts/load-test-public.mjs --create-sample`): giả lập **500 khách mở cùng lúc 1 link thiệp** → xác nhận Redis cache hoạt động ổn định, không quá tải kết nối PostgreSQL.
   - [x] Kiểm thử chống spam: xác minh Rate Limit Redis chặn request thứ 6 trong 10 phút cho RSVP và Lời chúc (HTTP 429).
3. **Bảo mật & Triển khai Production (Production Readiness)**
   - [x] Review bảo mật toàn bộ API: kiểm tra RBAC ownership (`wedding.userId === session.user.id`), XSS sanitization, cấu hình security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy`) trong `next.config.ts`.
   - [x] Bộ triển khai: `Dockerfile`, `docker-compose.prod.yml`, health check thật và [hướng dẫn triển khai](DEPLOYMENT_GUIDE.md).
   - [ ] *(Chủ dự án)* Thiết lập Hạ tầng Production:
     - **App Hosting:** Vercel Pro hoặc VPS Docker + Cloudflare Proxy.
     - **PostgreSQL:** Neon / Supabase / Managed PostgreSQL có **Automated Daily Backup** & Connection Pooling.
     - **Redis:** Upstash Redis (region Singapore `ap-southeast-1` cho độ trễ thấp tại Việt Nam).
     - **Media Storage:** Cloudflare R2 + Custom CDN Domain.
   - [ ] Thiết lập Observability: **Sentry** (error tracking), Uptime Monitor (`/api/v1/health`), Google Analytics / PostHog.
   - [x] Nội dung thương mại: Điều khoản sử dụng (`/terms`), Chính sách bảo mật (`/privacy`), ảnh demo cho mọi mẫu, trang 404 và trang lỗi, `robots.txt`, `sitemap.xml`.
   - [ ] *(Chủ dự án)* Điền hotline / Zalo OA (`SUPPORT_PHONE`, `SUPPORT_EMAIL`), nhờ người am hiểu pháp luật đọc hai trang pháp lý, viết hướng dẫn tạo thiệp.
   - [ ] *(Chủ dự án)* Chạy **Soft Launch (Beta)** với 5–10 cặp đôi thật, thu thập phản hồi sửa lỗi trước khi mở bán rộng rãi (`v1.0.0`).

---

## 4. ĐƯỜNG BĂNG SAU THƯƠNG MẠI HÓA (`P2` & `P3`)

* **Phase 2 — Growth (`v1.1` – `v1.3`):**
  * Tích hợp Webhook tự động duyệt chuyển khoản **SePay / PayOS** vào bảng `Order` (tận dụng cột `externalRef` đã chuẩn bị sẵn).
  * Ra mắt **Partner / Studio B2B Portal** (`role = PARTNER`): mua gói Credit giá sỉ, quản lý hàng trăm thiệp của khách, White-label logo/footer & wildcard subdomain `studio.happywed.vn`.
* **Phase 3 — Ecosystem (`v2.0`):**
  * **Digital Memory Book & Live Photo Wall:** Chuyển thiệp sang chế độ lưu giữ sau lễ cưới; khách quét QR tại sảnh tiệc upload ảnh chụp thực tế lên bức tường ảnh chung.
  * **AI Love Story Assistant:** Hỗ trợ viết lại câu chuyện tình yêu theo giọng văn tạp chí/thơ mộng.
  * **Print-on-Demand QR Sync:** Xuất file in thiệp giấy gắn mã QR cá nhân hóa đồng bộ với thiệp online.

---

## 5. RỦI RO KỸ THUẬT CHÍNH & BIỆN PHÁP PHÒNG NGỪA

| Rủi ro | Ảnh hưởng | Biện pháp giảm thiểu |
| :--- | :--- | :--- |
| Ảnh cưới gốc quá nặng (15–20MB/ảnh) làm chậm tải trên 4G | Khách thoát thiệp trước khi xem xong | Ép xử lý qua `Sharp` thành WebP `400px`/`1080px` + `loading="lazy"` + CDN Cloudflare |
| Zalo In-App Browser chặn tự phát nhạc & cache ảnh OG cũ | Mất cảm xúc mở thiệp, ảnh share Zalo sai | Chỉ phát nhạc trong sự kiện click mở thiệp; đổi URL ảnh OG kèm version hash mỗi lần cập nhật |
| 500 khách mở link cùng lúc trong khung giờ gửi thiệp | Nghẽn DB PostgreSQL | Cache payload public trên Redis (TTL 120s, tự invalidate khi chỉnh sửa/duyệt lời chúc) |
| Chuyển khoản sai nội dung `HW {ORDER_CODE}` | Chậm duyệt đơn, tốn công CSKH | Cho phép upload ảnh bill + nút 1-chạm Copy nội dung chuyển khoản + Admin đối chiếu trực tiếp |
