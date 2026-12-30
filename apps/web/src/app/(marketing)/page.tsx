import Link from "next/link";
import { Sparkles, Palette, Smartphone, QrCode, ArrowRight } from "lucide-react";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

export default function MarketingHomePage() {
  return (
    <div className="min-h-[100dvh] bg-[#FAF8F5] text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-2xl font-semibold tracking-wider [font-family:var(--font-display-serif)]"
          >
            HAPPYWED
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-stone-600 md:flex">
            <Link href="/themes" className="hover:text-stone-900">
              Kho Mẫu High-Art
            </Link>
            <Link href="/astrology" className="hover:text-stone-900">
              Gợi Ý Cung &amp; Mệnh
            </Link>
            <Link href="/pricing" className="hover:text-stone-900">
              Bảng Giá
            </Link>
            <Link href="/builder/demo" className="hover:text-stone-900">
              Thử Hybrid Builder
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Đăng nhập</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard">Tạo thiệp ngay</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <Badge variant="accent" className="mb-6">
            Digital Wedding Hub • High-Art &amp; Chiêm Tinh
          </Badge>
          <h1 className="mx-auto max-w-3xl text-5xl font-light leading-tight tracking-tight [font-family:var(--font-display-serif)] sm:text-6xl">
            Thiệp cưới kỹ thuật số mang ngôn ngữ triển lãm &amp; dấu ấn Cung – Mệnh
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-stone-600">
            Kết hợp trải nghiệm kể chuyện tương tác (Scrollytelling), cá nhân hóa lời mời theo từng
            khách gửi qua Zalo/Messenger và thuật toán gợi ý Concept theo 12 Cung Hoàng Đạo &amp;
            Ngũ Hành Á Đông.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/astrology">
                <Sparkles className="h-4 w-4" />
                Khám phá Concept theo ngày sinh
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/demo-editorial-vogue?g=ban-than">
                Xem thiệp mẫu thực tế
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-24 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            {
              icon: Palette,
              title: "Theme-as-Code High-Art",
              desc: "Mỗi mẫu là một tác phẩm độc lập với Design Tokens CSS Variables, bảo toàn lưới tạp chí.",
            },
            {
              icon: Sparkles,
              title: "Chiêm Tinh & Ngũ Hành",
              desc: "Tự động quy đổi Âm lịch, Can Chi, Nạp Âm & 4 Nguyên tố để chấm điểm mẫu phù hợp nhất.",
            },
            {
              icon: Smartphone,
              title: "Chuẩn Zalo & Mobile",
              desc: "SSR OpenGraph 1200x630 sắc nét, khung hình 100dvh chống giật và âm thanh Zalo-safe.",
            },
            {
              icon: QrCode,
              title: "RSVP & VietQR Mừng Cưới",
              desc: "Quản lý danh sách khách cá nhân hóa (?g=code), chốt bàn tự động và thanh toán QR gọn nhẹ.",
            },
          ].map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <item.icon className="mb-2 h-5 w-5 text-amber-700" />
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>

        <section className="border-t border-stone-200 bg-white py-14">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div>
              <h2 className="text-2xl font-light [font-family:var(--font-display-serif)]">
                Lối tắt hệ thống (Sprint 1 Architecture)
              </h2>
              <p className="text-sm text-stone-500">
                Các phân hệ đã được khởi tạo theo đúng cấu trúc Monorepo trong SRS.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" asChild>
                <Link href="/dashboard">Couple Dashboard</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link href="/builder/demo">Hybrid Builder</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link href="/admin">Super Admin Portal</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
