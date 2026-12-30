import Link from "next/link";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";
import { formatVnd } from "@/lib/format";
import { PACKAGE_FEATURES, PACKAGE_PRICES_VND } from "@/lib/package-tiers";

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
    price: formatVnd(PACKAGE_PRICES_VND.SIGNATURE),
    desc: "Xuất bản thiệp chính thức, cá nhân hóa tên khách mời qua Zalo & RSVP không giới hạn.",
    features: PACKAGE_FEATURES.SIGNATURE,
  },
  {
    tier: "COUTURE",
    name: "Gói Couture (Độc Bản)",
    price: formatVnd(PACKAGE_PRICES_VND.COUTURE),
    desc: "Mở khóa bộ sưu tập Couture High-Art, hỗ trợ thiết kế riêng và lưu giữ vĩnh viễn.",
    features: PACKAGE_FEATURES.COUTURE,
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
