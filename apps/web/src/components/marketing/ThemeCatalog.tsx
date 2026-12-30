"use client";

import * as React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import {
  ColorDots,
  FAMILY_OPTIONS,
  FilterSelect,
  ThemeSearchField,
} from "@/components/themes/theme-filter-controls";
import type { CatalogTheme } from "@/lib/catalog";
import { saveDesignDraft } from "@/lib/design-draft";
import { useFavourites } from "@/lib/favourites";
import { PACKAGE_NAMES, PAID_TIERS } from "@/lib/package-tiers";
import { getCreateWeddingHref, getThemePhoneImage } from "@/lib/theme-copy";
import {
  filterThemes,
  NO_FILTERS,
  parseFilterSearch,
  STYLE_FILTERS,
  toFilterSearch,
  type ThemeFilters,
} from "@/lib/theme-filters";
import { COLOR_FILTERS } from "@/lib/theme-search";
import { THEME_NGU_HANH, THEME_TAG_LABELS } from "@/lib/theme-tags";
import { useShowMore } from "@/lib/use-show-more";
import { CompareDialog } from "./CompareDialog";
import { CoupleNameBar } from "./CoupleNameBar";
import { QuickPreview } from "./QuickPreview";
import { ShowMoreButton } from "./ShowMoreButton";
import { ThemeCard } from "./ThemeCard";

const PAGE_SIZE = 24;
const MAX_COMPARED = 3;
const URL_DELAY_MS = 300;

const NGU_HANH_OPTIONS = THEME_NGU_HANH.map((value) => ({
  value,
  label: `Mệnh ${THEME_TAG_LABELS[value]}`,
}));
const TIER_OPTIONS = PAID_TIERS.map((value) => ({ value, label: `Gói ${PACKAGE_NAMES[value]}` }));

function Chip({ isOn, ...props }: React.ComponentProps<"button"> & { isOn: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      className={cn(
        "flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap",
        isOn
          ? "border-stone-900 bg-stone-900 text-white"
          : "border-stone-300 bg-white text-stone-700 hover:border-stone-900",
      )}
      {...props}
    />
  );
}

/** Keeps the address in step with the filters, so the link shows somebody else the same list. */
function useFiltersInUrl(filters: ThemeFilters, setFilters: (filters: ThemeFilters) => void) {
  const search = toFilterSearch(filters);

  React.useEffect(() => {
    // Coming back with the browser's Back button brings the address, but not always the server's answer to it
    const fromUrl = parseFilterSearch(Object.fromEntries(new URLSearchParams(window.location.search)));
    if (toFilterSearch(fromUrl) !== search) setFilters(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the page opens
  }, []);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const { pathname, search: current, hash } = window.location;
      if (current !== search) window.history.replaceState(null, "", `${pathname}${search}${hash}`);
    }, URL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);
}

function EmptyList({ children, action, onAction }: { children: React.ReactNode; action: string; onAction: () => void }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center">
      <p className="text-stone-700">{children}</p>
      <Button variant="outline" className="mt-4" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}

export function ThemeCatalog({
  themes,
  initialFilters,
}: {
  themes: CatalogTheme[];
  initialFilters: ThemeFilters;
}) {
  const [filters, setFilters] = React.useState(initialFilters);
  const [onlyLiked, setOnlyLiked] = React.useState(false);
  const [preview, setPreview] = React.useState<CatalogTheme | null>(null);
  const [comparedCodes, setComparedCodes] = React.useState<string[]>([]);
  const [isComparing, setIsComparing] = React.useState(false);
  useFiltersInUrl(filters, setFilters);

  const favourites = useFavourites();
  // A theme switched off since it was liked is no longer in the catalog
  const liked = themes.filter((theme) => favourites.includes(theme.code));
  const compared = comparedCodes.flatMap((code) => themes.find((theme) => theme.code === code) ?? []);

  // Typing stays quick: the list catches up right after
  const query = React.useDeferredValue(filters.query);
  const found = React.useMemo(
    () => filterThemes(onlyLiked ? liked : themes, { ...filters, query }),
    // `liked` is a new list on every render, but only changes with these
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [themes, favourites, onlyLiked, filters, query],
  );
  const { shown, remaining, showMore } = useShowMore(
    found,
    PAGE_SIZE,
    JSON.stringify({ ...filters, query, onlyLiked }),
  );
  const isFiltered = onlyLiked || toFilterSearch(filters) !== "";
  const colorLabel = COLOR_FILTERS.find((color) => color.value === filters.color)?.label;

  const updateFilters = (patch: Partial<ThemeFilters>) => setFilters((prev) => ({ ...prev, ...patch }));

  function clearFilters() {
    setFilters(NO_FILTERS);
    setOnlyLiked(false);
  }

  function toggleCompared(code: string) {
    setComparedCodes((codes) =>
      codes.includes(code) ? codes.filter((item) => item !== code) : [...codes, code].slice(0, MAX_COMPARED),
    );
  }

  return (
    <>
      <CoupleNameBar />

      <div className="sticky top-16 z-20 -mx-4 mt-5 flex items-center gap-2 bg-[#FAF8F5]/95 px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6">
        <ThemeSearchField
          value={filters.query}
          onChange={(value) => updateFilters({ query: value })}
          className="min-w-0 flex-1 sm:max-w-sm"
        />
        <Chip isOn={onlyLiked} onClick={() => setOnlyLiked((prev) => !prev)}>
          <Heart className={cn("h-4 w-4", liked.length > 0 && "fill-[#C8102E] text-[#C8102E]")} />
          <span>
            <span className="max-sm:sr-only">Đã thích </span>({liked.length})
          </span>
        </Chip>
      </div>

      <div className="mt-2 space-y-3">
        <div className="flex flex-wrap items-center gap-x-3">
          <ColorDots
            value={filters.color}
            onChange={(color) => updateFilters({ color })}
            className="-ml-1.5"
          />
          <span className="text-sm text-stone-600 max-sm:hidden">{colorLabel}</span>
        </div>
        <div
          role="group"
          aria-label="Phong cách"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {STYLE_FILTERS.map(({ value, label }) => (
            <Chip key={value} isOn={filters.style === value} onClick={() => updateFilters({ style: value })}>
              {label}
            </Chip>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:flex">
          <FilterSelect
            label="Dòng bố cục"
            allLabel="Mọi dòng"
            value={filters.family}
            options={FAMILY_OPTIONS}
            onChange={(family) => updateFilters({ family })}
          />
          <FilterSelect
            label="Ngũ Hành"
            allLabel="Mọi mệnh"
            value={filters.nguHanh}
            options={NGU_HANH_OPTIONS}
            onChange={(nguHanh) => updateFilters({ nguHanh })}
          />
          <FilterSelect
            label="Gói"
            allLabel="Mọi gói"
            value={filters.tier}
            options={TIER_OPTIONS}
            onChange={(tier) => updateFilters({ tier })}
          />
        </div>
      </div>

      <div className="mt-4 flex min-h-11 flex-wrap items-center gap-x-5">
        <p aria-live="polite" className="text-sm text-stone-600">
          {isFiltered ? `Tìm thấy ${found.length} / ${themes.length} mẫu` : `${themes.length} mẫu`}
        </p>
        {isFiltered && (
          <button
            type="button"
            onClick={clearFilters}
            className="py-2.5 text-sm font-medium underline underline-offset-4"
          >
            Xóa bộ lọc
          </button>
        )}
        {onlyLiked && liked.length >= 2 && liked.length <= MAX_COMPARED && (
          <button
            type="button"
            onClick={() => {
              setComparedCodes(liked.map((theme) => theme.code));
              setIsComparing(true);
            }}
            className="py-2.5 text-sm font-medium underline underline-offset-4"
          >
            So sánh {liked.length} mẫu đã thích
          </button>
        )}
      </div>

      {found.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-4">
          {shown.map((theme) => (
            <li key={theme.code}>
              <ThemeCard
                theme={theme}
                onPreview={() => setPreview(theme)}
                compare={{
                  isOn: comparedCodes.includes(theme.code),
                  isFull: comparedCodes.length >= MAX_COMPARED,
                  onToggle: () => toggleCompared(theme.code),
                }}
              >
                <Link
                  href={getCreateWeddingHref(theme.code)}
                  onClick={() => saveDesignDraft(theme.code, {})}
                  className="py-2.5 underline underline-offset-4"
                >
                  Làm thiệp này
                </Link>
              </ThemeCard>
            </li>
          ))}
        </ul>
      ) : onlyLiked && liked.length === 0 ? (
        <EmptyList action="Xem tất cả mẫu" onAction={clearFilters}>
          Bạn chưa thích mẫu nào. Chạm vào trái tim trên mẫu để giữ lại xem sau.
        </EmptyList>
      ) : (
        <EmptyList action="Bỏ lọc, xem tất cả" onAction={clearFilters}>
          Chưa có mẫu nào khớp. Bạn thử bỏ bớt một lựa chọn nhé.
        </EmptyList>
      )}
      <ShowMoreButton remaining={remaining} onClick={showMore} />

      {compared.length > 0 && (
        <div className="sticky bottom-4 z-20 mt-8 flex justify-center">
          <div className="flex items-center gap-3 rounded-full bg-stone-900 py-2 pr-2 pl-4 text-white shadow-2xl">
            <span aria-hidden="true" className="flex -space-x-2">
              {compared.map((theme) => (
                <img
                  key={theme.code}
                  src={getThemePhoneImage(theme.code)}
                  alt=""
                  className="h-10 w-7 rounded-md object-cover object-top ring-2 ring-stone-900"
                />
              ))}
            </span>
            <button
              type="button"
              onClick={() => setComparedCodes([])}
              className="px-1 py-2.5 text-sm underline underline-offset-4"
            >
              Bỏ chọn
            </button>
            <button
              type="button"
              disabled={compared.length < 2}
              onClick={() => setIsComparing(true)}
              className="h-11 rounded-full bg-white px-4 text-sm font-medium whitespace-nowrap text-stone-900 disabled:bg-stone-700 disabled:text-stone-300"
            >
              {compared.length < 2 ? "Chọn thêm 1 mẫu" : `So sánh ${compared.length} mẫu`}
            </button>
          </div>
        </div>
      )}

      {isComparing && compared.length > 0 && (
        <CompareDialog themes={compared} onRemove={toggleCompared} onClose={() => setIsComparing(false)} />
      )}
      {preview && (
        <QuickPreview
          theme={preview}
          themes={found.includes(preview) ? found : themes}
          onThemeChange={setPreview}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
