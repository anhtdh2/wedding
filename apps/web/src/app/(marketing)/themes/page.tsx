import type { Metadata } from "next";
import { ThemeCatalog } from "@/components/marketing/ThemeCatalog";
import { loadCatalogThemes } from "@/lib/catalog";
import { parsePage } from "@/lib/pages";
import { parseFilterSearch } from "@/lib/theme-filters";

export const metadata: Metadata = {
  title: "Kho mẫu thiệp cưới",
  description: "Xem thử từng mẫu ngay trên trang: thiệp Hàn Quốc, tạp chí, truyền thống, báo cưới, phim.",
};

// Themes can be switched off in /admin/themes at any time
export const dynamic = "force-dynamic";

export default async function ThemesCatalogPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await props.searchParams;
  return (
    <div className="mx-auto max-w-[84rem] px-5 pt-8 pb-16 sm:px-6 sm:pt-10">
      <div className="mb-6 text-center">
        <h1 className="headline text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.08] tracking-[-0.04em]">Kho mẫu thiệp</h1>
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-pretty text-ink-2">
          Chạm vào điện thoại để mở thiệp thật. Chọn rồi vẫn đổi mẫu khác được, ảnh và lời mời giữ nguyên.
        </p>
      </div>
      <ThemeCatalog themes={await loadCatalogThemes()} initialFilters={parseFilterSearch(params)} initialPage={parsePage(params)} />
    </div>
  );
}
