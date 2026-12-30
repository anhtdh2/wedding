import Link from "next/link";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

const PLANS = [
  {
    tier: "FREE",
    name: "Bản Nháp (Draft)",
    price: "0đ",
    desc: "Trải nghiệm Hybrid Builder, xem gợi ý Cung & Mệnh và xem thử trực tiếp.",
    features: ["Tạo & chỉnh sửa không giới hạn", "Xem thử có watermark", "Chưa xuất bản public chính thức"],
  },
  {
    tier: "SIGNATURE",
    name: "Gói Signature",
    price: "499.000đ",
    desc: "Xuất bản thiệp chính thức, cá nhân hóa tên khách mời qua Zalo & RSVP không giới hạn.",
    features: [
      "Gỡ toàn bộ watermark",
      "Link cá nhân hóa ?g={code} & quản lý khách mời",
      "Sổ lưu bút, đếm ngược, VietQR Nhà Trai/Nhà Gái",
      "Thanh toán nhanh qua QR Admin",
    ],
  },
  {
    tier: "COUTURE",
    name: "Gói Couture (Độc Bản)",
    price: "1.990.000đ",
    desc: "Mở khóa bộ sưu tập Couture High-Art, hỗ trợ thiết kế riêng và lưu giữ vĩnh viễn.",
    features: [
      "Toàn bộ quyền lợi gói Signature",
      "Mở khóa mẫu Haute Couture & hiệu ứng nâng cao",
      "Hỗ trợ biên tập nội dung & ảnh cưới trực tiếp",
      "Lưu giữ kỷ niệm vĩnh viễn",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <Badge variant="accent">B2C DIY &amp; Couture</Badge>
          <h1 className="mt-2 text-4xl font-light [font-family:var(--font-display-serif)]">
            Bảng Giá Dịch Vụ HappyWed
          </h1>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/">Trang chủ</Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <Card key={plan.tier} className={plan.tier === "SIGNATURE" ? "border-stone-900" : ""}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <p className="text-3xl font-semibold">{plan.price}</p>
              <CardDescription>{plan.desc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-stone-600">
                {plan.features.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
              <Button className="w-full" variant={plan.tier === "SIGNATURE" ? "primary" : "outline"} asChild>
                <Link href="/dashboard">Chọn gói {plan.name}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
