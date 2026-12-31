"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Heart, SlidersHorizontal } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import {
  ColorDots,
  FAMILY_OPTIONS,
  FilterSelect,
  ThemeSearchField,
} from "@/components/themes/theme-filter-controls";
import { Pagination } from "@/components/shared/Pagination";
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
import { getPage, parsePage, withPage } from "@/lib/pages";
import { CompareDialog } from "./CompareDialog";
import { CoupleNameBar } from "./CoupleNameBar";
import { QuickPreview } from "./QuickPreview";
import { ThemeCard } from "./ThemeCard";

/** Fills whole rows at two, three and four columns. */
const PAGE_SIZE = 12;
const MAX_COMPARED = 3;
const URL_DELAY_MS = 300;

const NGU_HANH_OPTIONS = THEME_NGU_HANH.map((value) => ({
  value,
  label: `Mệnh ${THEME_TAG_LABELS[value]}`,
}));
const TIER_OPTIONS = PAID_TIERS.map((value) => ({ value, label: `Gói ${PACKAGE_NAMES[value]}` }));

function Chip({ isOn, className, ...props }: React.ComponentProps<"button"> & { isOn: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      className={cn(
        "flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap max-sm:px-3.5 lg:h-10 lg:px-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        isOn ? "bg-brand text-white" : "text-ink-2 hover:bg-brand-soft hover:text-brand",
        className,
      )}
      {...props}
    />
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-2.5 text-sm font-medium">{title}</h2>
      {children}
    </div>
  );
}

/** Keeps the address in step with the filters and the page, so the link shows somebody else the same list. */
function useListInUrl(filters: ThemeFilters, page: number, restore: (filters: ThemeFilters, page: number) => void) {
  const search = withPage(toFilterSearch(filters), page);

  React.useEffect(() => {
    // Coming back with the browser's Back button brings the address, but not always the server's answer to it
    const params = Object.fromEntries(new URLSearchParams(window.location.search));
    const fromUrl = parseFilterSearch(params);
    const pageInUrl = parsePage(params);
    if (withPage(toFilterSearch(fromUrl), pageInUrl) !== search) restore(fromUrl, pageInUrl);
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
    <div className="sheet mt-6 rounded-3xl px-6 py-16 text-center">
      <p className="text-ink-2">{children}</p>
      <Button variant="outline" className="mt-4" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}

export function ThemeCatalog({
  themes,
  initialFilters,
  initialPage,
}: {
  themes: CatalogTheme[];
  initialFilters: ThemeFilters;
  initialPage: number;
}) {
  const [filters, setFilters] = React.useState(initialFilters);
  const [onlyLiked, setOnlyLiked] = React.useState(false);
  const [preview, setPreview] = React.useState<CatalogTheme | null>(null);
  const [comparedCodes, setComparedCodes] = React.useState<string[]>([]);
  const [isComparing, setIsComparing] = React.useState(false);
  /** On a phone the finer filters stay folded away. */
  const [isFilterOpen, setIsFilterOpen] = React.useState(false);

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
  const listRef = React.useRef<HTMLDivElement>(null);
  const [wantedPage, setWantedPage] = React.useState(initialPage);
  const { shown, page, pageCount } = getPage(found, PAGE_SIZE, wantedPage);
  useListInUrl(filters, page, (nextFilters, nextPage) => {
    setFilters(nextFilters);
    setWantedPage(nextPage);
  });
  const isFiltered = onlyLiked || toFilterSearch(filters) !== "";
  const colorLabel = COLOR_FILTERS.find((color) => color.value === filters.color)?.label;

  /** Another list starts on its first page. */
  function updateFilters(patch: Partial<ThemeFilters>) {
    setFilters((prev) => ({ ...prev, ...patch }));
    setWantedPage(1);
  }

  function turnTo(next: number) {
    setWantedPage(next);
    listRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function toggleOnlyLiked() {
    setOnlyLiked((prev) => !prev);
    setWantedPage(1);
  }

  function clearFilters() {
    updateFilters(NO_FILTERS);
    setOnlyLiked(false);
  }

  function toggleCompared(code: string) {
    setComparedCodes((codes) =>
      codes.includes(code) ? codes.filter((item) => item !== code) : [...codes, code].slice(0, MAX_COMPARED),
    );
  }

  const styleChips = STYLE_FILTERS.map(({ value, label }) => (
    <Chip key={value} isOn={filters.style === value} onClick={() => updateFilters({ style: value })}>
      {label}
    </Chip>
  ));

  return (
    <>
      <CoupleNameBar />

      <div className="sheet bg-white! sticky top-[calc(var(--bar)+0.25rem)] z-20 mt-4 space-y-2.5 rounded-[1.75rem] p-2.5">
        <div className="flex items-center gap-2">
          <ThemeSearchField
            value={filters.query}
            onChange={(value) => updateFilters({ query: value })}
            className="min-w-0 flex-1 lg:hidden"
          />
          <Chip
            isOn={isFilterOpen}
            aria-expanded={isFilterOpen}
            aria-controls="theme-filters"
            onClick={() => setIsFilterOpen((prev) => !prev)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> <span className="max-sm:sr-only">Bộ lọc</span>
          </Chip>
          <div
            role="group"
            aria-label="Phong cách"
            className="hidden min-w-0 flex-1 flex-wrap gap-1.5 lg:flex"
          >
            {styleChips}
          </div>
          <Chip isOn={onlyLiked} title="Mẫu đã thích" onClick={toggleOnlyLiked}>
            <Heart className={cn("h-4 w-4", liked.length > 0 && !onlyLiked && "fill-brand text-brand", onlyLiked && "fill-white")} />
            <span className={cn("tabular-nums", liked.length === 0 && "max-sm:sr-only")}>
              <span className="sr-only">Đã thích </span>
              {liked.length}
            </span>
          </Chip>
        </div>
        <div
          role="group"
          aria-label="Phong cách"
          className="-mx-2.5 flex gap-1.5 overflow-x-auto px-2.5 [scrollbar-width:none] lg:hidden"
        >
          {styleChips}
        </div>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[15.5rem_1fr] lg:gap-8">
        <div
          id="theme-filters"
          className={cn(
            "sheet space-y-6 rounded-3xl p-5 max-lg:mb-6 lg:sticky lg:top-[calc(var(--bar)+5.25rem)] lg:block lg:self-start",
            !isFilterOpen && "max-lg:hidden",
          )}
        >
          <ThemeSearchField
            value={filters.query}
            onChange={(value) => updateFilters({ query: value })}
            className="max-lg:hidden"
          />
          <FilterGroup title={colorLabel ? `Màu: ${colorLabel}` : "Màu thiệp"}>
            <ColorDots value={filters.color} onChange={(color) => updateFilters({ color })} className="-mx-2" />
          </FilterGroup>
          <FilterGroup title="Dòng bố cục">
            <FilterSelect
              label="Dòng bố cục"
              allLabel="Mọi dòng"
              value={filters.family}
              options={FAMILY_OPTIONS}
              onChange={(family) => updateFilters({ family })}
            />
          </FilterGroup>
          <FilterGroup title="Ngũ Hành">
            <FilterSelect
              label="Ngũ Hành"
              allLabel="Mọi mệnh"
              value={filters.nguHanh}
              options={NGU_HANH_OPTIONS}
              onChange={(nguHanh) => updateFilters({ nguHanh })}
            />
          </FilterGroup>
          <FilterGroup title="Gói">
            <FilterSelect
              label="Gói"
              allLabel="Mọi gói"
              value={filters.tier}
              options={TIER_OPTIONS}
              onChange={(tier) => updateFilters({ tier })}
            />
          </FilterGroup>
        </div>

        <div ref={listRef} className="min-w-0 scroll-mt-[calc(var(--bar)+8rem)] lg:scroll-mt-[calc(var(--bar)+5.25rem)]">
          <div className="flex min-h-11 flex-wrap items-center gap-x-5">
            <p aria-live="polite" className="text-sm text-ink-3">
              {isFiltered ? `Tìm thấy ${found.length} / ${themes.length} mẫu` : `${themes.length} mẫu`}
            </p>
            {isFiltered && (
              <button type="button" onClick={clearFilters} className="py-2.5 text-sm font-medium text-brand hover:underline">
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
                className="py-2.5 text-sm font-medium text-brand hover:underline"
              >
                So sánh {liked.length} mẫu đã thích
              </button>
            )}
          </div>

      {found.length > 0 ? (
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12 xl:grid-cols-4">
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
                  className="inline-flex items-center gap-0.5 py-2 hover:underline hover:underline-offset-4"
                >
                  Làm thiệp này <ChevronRight className="h-4 w-4" />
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
          <Pagination page={page} pageCount={pageCount} onChange={turnTo} />
        </div>
      </div>

      {compared.length > 0 && (
        <div className="sticky bottom-4 z-20 mt-8 flex justify-center">
          <div className="flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-4 text-white shadow-2xl">
            <span aria-hidden="true" className="flex -space-x-2">
              {compared.map((theme) => (
                <img
                  key={theme.code}
                  src={getThemePhoneImage(theme.code)}
                  alt=""
                  className="h-10 w-7 rounded-md object-cover object-top ring-2 ring-ink"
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
              className="h-11 rounded-full bg-white px-4 text-sm font-medium whitespace-nowrap text-ink disabled:bg-ink-4 disabled:text-white/70"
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
