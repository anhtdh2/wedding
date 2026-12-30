import Link from "next/link";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

export default function AdminPortalPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="warning">Super Admin Portal • RBAC ADMIN</Badge>
          <h1 className="mt-2 text-3xl font-light [font-family:var(--font-display-serif)]">
            Quản Trị Hệ Thống HappyWed
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Duyệt đơn hàng thanh toán thủ công, cấu hình mã QR nhận tiền và quản trị kho Theme.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/">Trang chủ</Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Duyệt Đơn Hàng (Manual QR)</CardTitle>
            <CardDescription>
              Kiểm tra ảnh biên lai khách tải lên và bấm Approve để tự động chuyển thiệp sang PUBLISHED.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code className="text-xs text-stone-500">PATCH /api/v1/admin/orders/:id/verify</code>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cấu Hình QR Thanh Toán</CardTitle>
            <CardDescription>
              Upload ảnh QR cá nhân của Admin, số tài khoản, tên ngân hàng và cú pháp HW &#123;ORDER_CODE&#125;.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code className="text-xs text-stone-500">PUT /api/v1/admin/payment-config</code>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kho Theme &amp; Gói Cước</CardTitle>
            <CardDescription>
              Bật/tắt mẫu High-Art, gắn thẻ Cung/Ngũ hành phục vụ Recommendation Engine.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code className="text-xs text-stone-500">GET /api/v1/themes</code>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
