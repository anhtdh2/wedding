import type { Metadata } from "next";
import { ThemeCatalog } from "@/components/marketing/ThemeCatalog";
import { loadCatalogThemes } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Kho mẫu thiệp cưới",
  description: "Xem thử từng mẫu ngay trên trang: thiệp Hàn Quốc, tạp chí, truyền thống, báo cưới, phim.",
};

// Themes can be switched off in /admin/themes at any time
export const dynamic = "force-dynamic";

export default async function ThemesCatalogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-light [font-family:var(--font-display-serif)] sm:text-5xl">
        Kho mẫu thiệp
      </h1>
      <p className="mt-3 mb-9 max-w-xl leading-relaxed text-stone-600">
        Chạm vào điện thoại để mở thử thiệp thật. Chọn rồi vẫn đổi mẫu khác được, ảnh và lời mời giữ
        nguyên.
      </p>
      <ThemeCatalog themes={await loadCatalogThemes()} />
    </div>
  );
}
