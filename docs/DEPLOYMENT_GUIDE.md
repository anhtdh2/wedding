# Hướng dẫn triển khai Thiệp Hồng

Dành cho người đưa `thiephong.vn` lên máy chủ thật. Làm lần lượt từ mục 1 đến mục 7, rồi đánh dấu hết [danh sách mở bán](#8-danh-sách-trước-khi-mở-bán).

## 1. Cần chuẩn bị

| Hạng mục | Khuyến nghị | Ghi chú |
| :--- | :--- | :--- |
| Máy chủ | VPS Ubuntu, 2 vCPU, 4 GB RAM, đặt tại Singapore hoặc Việt Nam | Có Docker và Docker Compose bản 2.20 trở lên |
| PostgreSQL 16 | Chạy kèm trong `docker-compose.prod.yml`, hoặc Neon / Supabase | Phải sao lưu hằng ngày (mục 6) |
| Redis 7 | Upstash khu vực Singapore (`ap-southeast-1`), hoặc chạy kèm | Mất Redis web vẫn chạy, chỉ chậm hơn |
| Cloudflare R2 | **Hai** bucket: một công khai, một riêng tư | Bắt buộc. Thiếu R2 thì không tải được ảnh |
| Resend | Tên miền gửi thư đã xác thực | Thiếu thì khách không nhận được email duyệt đơn |
| Telegram | Một bot và một nhóm cho quản trị | Thiếu thì phải tự vào trang quản trị xem đơn mới |

## 2. Biến môi trường

Tạo file `.env.production` ở gốc repo **trên máy chủ**. File này đã nằm trong `.gitignore`, đừng gửi qua chat hay commit.

```bash
cp .env.example .env.production && chmod 600 .env.production
```

| Biến | Giá trị | Bắt buộc |
| :--- | :--- | :---: |
| `NODE_ENV` | `production` | Có |
| `NEXT_PUBLIC_APP_URL` | `https://thiephong.vn`, không có dấu `/` ở cuối. Đổi thì phải build lại | Có |
| `POSTGRES_PASSWORD` | Mật khẩu của PostgreSQL chạy kèm. Dùng `openssl rand -hex 24` để không vướng ký tự đặc biệt | Khi chạy kèm |
| `DATABASE_URL` | Chạy kèm: `postgresql://happywed:<POSTGRES_PASSWORD>@postgres:5432/happywed?schema=public` | Có |
| `REDIS_URL` | Upstash: `rediss://default:<mật khẩu>@<tên>.upstash.io:6379` (hai chữ `s`). Chạy kèm: `redis://redis:6379` | Có |
| `AUTH_SECRET` | Kết quả của `openssl rand -base64 32`. Đổi giá trị này thì mọi người bị đăng xuất | Có |
| `AUTH_TRUST_HOST` | `true`, vì web đứng sau reverse proxy | Có |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Khóa API có quyền đọc và ghi cả hai bucket | Có |
| `R2_BUCKET_NAME` | Bucket công khai cho ảnh cưới và nhạc | Có |
| `R2_PUBLIC_URL` | Tên miền gắn với bucket công khai, ví dụ `https://cdn.thiephong.vn`. Đổi thì phải build lại | Có |
| `R2_PRIVATE_BUCKET_NAME` | Bucket riêng tư cho ảnh biên lai, khác bucket trên | Có |
| `RESEND_API_KEY`, `EMAIL_FROM` | Khóa Resend và địa chỉ gửi, ví dụ `Thiệp Hồng <no-reply@thiephong.vn>` | Nên có |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID` | Token của bot và mã nhóm quản trị | Nên có |
| `SUPPORT_EMAIL`, `SUPPORT_PHONE` | Cách khách liên hệ, hiện ở `/terms` và `/privacy` | Ít nhất một |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Đăng nhập Google. Địa chỉ gọi lại: `https://thiephong.vn/api/auth/callback/google` | Nếu dùng |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Tài khoản quản trị đầu tiên. Lệnh seed từ chối mật khẩu mẫu | Lần đầu |

### Hai bucket R2

1. Tạo bucket công khai, ví dụ `happywed-media`, rồi gắn tên miền `cdn.thiephong.vn` trong **Settings > Custom Domains**.
2. Tạo bucket riêng tư, ví dụ `happywed-private`. **Không** gắn tên miền và **không** bật địa chỉ `r2.dev`.
3. Tạo khóa API với quyền **Object Read & Write** cho đúng hai bucket này.

Biên lai có số tài khoản và tên người chuyển. Vì vậy khi `R2_PRIVATE_BUCKET_NAME` còn trống hoặc trùng bucket công khai, web từ chối nhận biên lai.

## 3. Chạy lần đầu

### Cách A: Docker trên một máy chủ

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

Lệnh này build image, tạo bảng, thêm tài khoản quản trị cùng 132 mẫu thiệp, rồi mở web ở `127.0.0.1:3000`. Web chỉ khởi động khi bước tạo bảng thành công.

Dùng PostgreSQL hay Redis thuê ngoài thì xóa dịch vụ tương ứng trong `docker-compose.prod.yml`, cùng các dòng nhắc tới nó dưới `depends_on`.

### Cách B: Vercel hoặc máy chủ có sẵn Node.js 20

Tạo bảng và dữ liệu đầu tiên bằng hai lệnh, với `DATABASE_URL` trỏ tới database thật:

```bash
pnpm --filter @happywed/database db:migrate:deploy && pnpm db:seed
```

Sau đó build và chạy:

```bash
pnpm build && pnpm --filter @happywed/web start
```

Lưu ý:

- Neon và Supabase có hai địa chỉ: chạy migration bằng địa chỉ **trực tiếp**, chạy web bằng địa chỉ **có pooler** kèm `?pgbouncer=true`.
- Trên máy chủ thật chỉ dùng `db:migrate:deploy`. Đừng chạy `db:push`, lệnh đó có thể xóa cột đang có dữ liệu.
- Chạy lại `db:seed` lúc nào cũng được: tag, gói và trạng thái bật tắt mẫu mà quản trị viên đã sửa được giữ nguyên.
- `STANDALONE_BUILD=true` chỉ dành cho Docker. Đừng đặt biến này khi chạy bằng `next start`.

## 4. HTTPS và địa chỉ thật của khách

Web giới hạn 20 lần trả lời và 20 lời chúc trong 10 phút cho mỗi địa chỉ IP, đọc từ header `X-Forwarded-For`. Cấu hình sai chỗ này gây một trong hai lỗi:

- Proxy chuyển nguyên header khách gửi lên: người xấu tự đặt IP giả để vượt giới hạn.
- Proxy ghi IP của Cloudflare: mọi khách bị tính chung một IP và bị chặn oan (lỗi 429).

Mẫu `/etc/caddy/Caddyfile` khi đứng sau Cloudflare (đám mây màu cam). Cập nhật dải IP theo <https://www.cloudflare.com/ips/>:

```caddyfile
{
	servers {
		trusted_proxies static 173.245.48.0/20 103.21.244.0/22 103.22.200.0/22 103.31.4.0/22 141.101.64.0/18 108.162.192.0/18 190.93.240.0/20 188.114.96.0/20 197.234.240.0/22 198.41.128.0/17 162.158.0.0/15 104.16.0.0/13 104.24.0.0/14 172.64.0.0/13 131.0.72.0/22
		client_ip_headers CF-Connecting-IP
	}
}

thiephong.vn {
	encode zstd gzip
	header Strict-Transport-Security "max-age=31536000"
	request_body {
		max_size 25MB
	}
	reverse_proxy 127.0.0.1:3000 {
		header_up X-Forwarded-For {client_ip}
	}
}
```

Không dùng Cloudflare Proxy thì bỏ khối `servers`. Tường lửa chỉ mở cổng 80, 443 và SSH.

Kiểm tra sau khi chạy: gửi trả lời từ hai điện thoại dùng hai mạng khác nhau. Máy thứ nhất gửi tới lần thứ 21 thì bị chặn (429), máy thứ hai vẫn gửi được.

Nếu bật Cloudflare Web Analytics, script của nó bị Content-Security-Policy chặn. Muốn dùng thì thêm nguồn vào `apps/web/src/lib/security-headers.ts` rồi build lại.

## 5. Kiểm tra sau khi chạy

```bash
curl -i https://thiephong.vn/api/v1/health
```

- `200`, `"database":"ok"`, `"redis":"ok"`: mọi thứ ổn.
- `200`, `"redis":"fallback"`: web vẫn chạy nhưng không có cache. Kiểm tra `REDIS_URL`.
- `503`: không kết nối được PostgreSQL. Xem log bằng `docker compose -f docker-compose.prod.yml logs web`.

Đăng nhập trang quản trị và làm ngay hai việc:

1. Vào **Cấu hình QR** (`/admin/payment-config`), thay ảnh QR và số tài khoản mẫu `0000000000` bằng tài khoản thật. Bỏ sót bước này thì khách chuyển tiền sai chỗ.
2. Làm trọn một đơn thử: tạo thiệp, tải biên lai, duyệt đơn, xem email và tin Telegram, rồi thu hồi đơn.

### Thử tải

```bash
node scripts/load-test-public.mjs --create-sample
```

Chạy trên bản cài thử có cùng cấu hình, vì script cần đọc database và Redis trong `.env`. Script tạo một thiệp tạm, giả 500 khách mở cùng lúc, in p50/p95/p99 rồi tự xóa thiệp.

## 6. Sao lưu và khôi phục

Neon, Supabase có sẵn sao lưu: bật lên và xem thời gian giữ. Nếu PostgreSQL chạy kèm, tạo `/usr/local/bin/happywed-backup`:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd /opt/happywed
mkdir -p /var/backups/happywed
chmod 700 /var/backups/happywed
file="/var/backups/happywed/$(date +%F).dump"
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U happywed -Fc happywed > "$file.tmp"
mv "$file.tmp" "$file"
find /var/backups/happywed -name '*.dump' -mtime +14 -delete
```

Cho chạy lúc 3 giờ sáng hằng ngày bằng `crontab -e`:

```cron
0 3 * * * /usr/local/bin/happywed-backup || echo "Sao lưu Thiệp Hồng lỗi" | logger -t happywed
```

- Chép thêm một bản ra ngoài máy chủ, ví dụ bằng `rclone` sang một bucket R2 riêng tư khác. Mất máy chủ thì bản nằm trên máy đó cũng mất.
- Mỗi tháng khôi phục thử một lần vào database tạm. Bản sao lưu chưa từng khôi phục thử thì chưa chắc dùng được.

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T postgres createdb -U happywed khoi_phuc_thu
```

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T postgres pg_restore -U happywed -d khoi_phuc_thu --no-owner < /var/backups/happywed/2027-01-01.dump
```

## 7. Theo dõi, cập nhật, xóa dữ liệu

**Uptime Monitor.** Tạo một mục kiểm tra trong UptimeRobot, Better Stack hoặc dịch vụ tương tự:

- Địa chỉ `https://thiephong.vn/api/v1/health`, mỗi phút một lần, chờ tối đa 10 giây.
- Báo động khi mã trả về khác `200` hai lần liên tiếp, gửi về nhóm Telegram quản trị.
- Nên thêm một mục mở trang thiệp demo `https://thiephong.vn/demo-royal-curtain`.

**Cập nhật phiên bản.** Sao lưu trước, lấy đúng tag rồi build lại:

```bash
git fetch --tags && git checkout v1.0.0
```

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

Web ngừng vài giây khi đổi container, nên làm lúc đêm. Muốn quay lại bản cũ thì checkout tag trước đó và chạy lại lệnh trên.

**Khách yêu cầu xóa dữ liệu.** Chưa có nút xóa tài khoản, nên quản trị viên làm tay sau khi xác nhận đúng chủ email:

1. Sao lưu, rồi ghi lại mã tài khoản: `SELECT id FROM "User" WHERE email = '...';`
2. Xóa trong một giao dịch, thay `<id>`. Danh sách khách và lời chúc bị xóa theo thiệp:

   ```sql
   BEGIN;
   DELETE FROM "Order" WHERE "userId" = '<id>';
   DELETE FROM "Wedding" WHERE "userId" = '<id>';
   DELETE FROM "User" WHERE id = '<id>';
   COMMIT;
   ```

3. Vào `/admin/weddings` bấm **Dọn tệp mồ côi** để xóa ảnh và nhạc.
4. Vào bucket riêng tư trên Cloudflare, xóa thư mục `private/qr-proof/<id>/`.

Nếu pháp luật buộc giữ chứng từ thanh toán, hãy lưu riêng số tiền và mã đơn trước khi xóa.

## 8. Danh sách trước khi mở bán

### Hạ tầng

- [ ] `/api/v1/health` trả `200` với `database` và `redis` đều `ok`.
- [ ] Đã thay tài khoản nhận tiền mẫu trong `/admin/payment-config`.
- [ ] Mật khẩu quản trị là mật khẩu riêng, và đã xóa `SEED_ADMIN_PASSWORD` khỏi `.env.production`.
- [ ] Mở thử link trực tiếp của một biên lai ở bucket riêng tư: phải bị từ chối.
- [ ] Bản sao lưu đêm đầu tiên đã có và khôi phục thử thành công.
- [ ] Uptime Monitor đã báo thử được.
- [ ] `SUPPORT_EMAIL` hoặc `SUPPORT_PHONE` hiện đúng ở `/terms` và `/privacy`.
- [ ] Người am hiểu pháp luật đã đọc `/terms`, `/privacy`, và đã rà các thủ tục cho website bán hàng.
- [ ] Đã gửi `https://thiephong.vn/sitemap.xml` lên Google Search Console.

### Thử trên điện thoại thật

Dùng một thiệp thật đã xuất bản, có ảnh bìa riêng, nhạc nền và tài khoản mừng cưới. Gửi cả link chung và link riêng của một khách, rồi đánh dấu từng ô.

| Việc cần thử | Zalo iOS | Zalo Android | Messenger iOS | Messenger Android |
| :--- | :---: | :---: | :---: | :---: |
| Gửi link: thẻ xem trước có ảnh 1200x630 rõ nét, không cắt mặt, đúng tên | [ ] | [ ] | [ ] | [ ] |
| Link riêng `?g=...`: tên khách đúng trên thẻ và trong thiệp | [ ] | [ ] | [ ] | [ ] |
| Chạm mở phong bì: nhạc phát ngay | [ ] | [ ] | [ ] | [ ] |
| Chạm mở rèm: rèm vén mượt, nhạc phát ngay | [ ] | [ ] | [ ] | [ ] |
| Cuộn hết thiệp: không giật khi thanh địa chỉ ẩn hiện, không trượt ngang | [ ] | [ ] | [ ] | [ ] |
| Sao chép STK rồi dán vào ứng dụng ngân hàng: đúng số | [ ] | [ ] | [ ] | [ ] |
| Tải QR: lưu được ảnh vào máy và quét ra đúng tên chủ tài khoản | [ ] | [ ] | [ ] | [ ] |
| Thêm vào lịch: file `.ics` mở bằng Lịch, đúng giờ và địa điểm | [ ] | [ ] | [ ] | [ ] |
| Báo tham dự và gửi lời chúc: hiện trong trang quản lý khách | [ ] | [ ] | [ ] | [ ] |
| Gõ chữ trong ô nhập: bàn phím không che ô đang gõ | [ ] | [ ] | [ ] | [ ] |
| Khóa màn hình khi nhạc đang phát rồi mở lại: thiệp vẫn dùng được | [ ] | [ ] | [ ] | [ ] |

Mẹo khi thử:

- Zalo giữ thẻ xem trước khá lâu. Sửa ảnh bìa mà thẻ chưa đổi thì gửi link kèm `?v=2`.
- Mã QR nằm ở tên miền VietQR, nên có trình duyệt mở ảnh thay vì tải về. Khi đó nhấn giữ ảnh để lưu.
- Nếu Zalo iOS không mở được file `.ics`, chọn mở bằng Safari. Ghi lại phiên bản Zalo và iOS để đội kỹ thuật xử lý.
