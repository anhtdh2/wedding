import Link from "next/link";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

export default function CoupleDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="outline">Couple Workspace</Badge>
          <h1 className="mt-2 text-3xl font-light [font-family:var(--font-display-serif)]">
            Quản Trị Thiệp Cưới &amp; Khách Mời
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Quản lý bản nháp, danh sách khách mời cá nhân hóa (?g=code), thống kê RSVP và đơn thanh toán QR.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/astrology">Gợi ý Cung &amp; Mệnh</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/builder/demo">Mở Hybrid Builder</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Thiệp của bạn</CardTitle>
            <CardDescription>Quản lý thiệp gộp hoặc nhân bản tách riêng Nhà Trai / Nhà Gái.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" asChild>
              <Link href="/builder/demo">Chỉnh sửa bản mẫu</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách Khách mời &amp; RSVP</CardTitle>
            <CardDescription>Import Excel/CSV, sinh link cá nhân hóa và copy lời mời Zalo.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-stone-500">API sẵn sàng: POST /api/v1/weddings/:id/guests/import</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Xuất bản &amp; Thanh toán QR</CardTitle>
            <CardDescription>Nâng cấp Signature/Couture, upload ảnh bill và theo dõi trạng thái duyệt.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-stone-500">API sẵn sàng: POST /api/v1/orders</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
