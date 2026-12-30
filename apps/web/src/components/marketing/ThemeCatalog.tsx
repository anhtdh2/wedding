"use client";

import * as React from "react";
import Link from "next/link";
import { Button, cn } from "@happywed/ui";
import type { CatalogTheme } from "@/lib/catalog";
import { PACKAGE_NAMES, PAID_TIERS } from "@/lib/package-tiers";
import { getCreateWeddingHref } from "@/lib/theme-copy";
import { filterThemes, NO_FILTERS, STYLE_FILTERS } from "@/lib/theme-filters";
import { THEME_NGU_HANH, THEME_TAG_LABELS } from "@/lib/theme-tags";
import { useShowMore } from "@/lib/use-show-more";
import { QuickPreview } from "./QuickPreview";
import { ShowMoreButton } from "./ShowMoreButton";
import { ThemeCard } from "./ThemeCard";

const PAGE_SIZE = 24;

const NGU_HANH_DOTS: Record<string, string> = {
  KIM: "bg-stone-300",
  MOC: "bg-green-700",
  THUY: "bg-blue-900",
  HOA: "bg-red-600",
  THO: "bg-amber-600",
};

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

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2 lg:flex-row lg:items-center">
      <span id={id} className="w-24 shrink-0 text-sm text-stone-500">
        {label}
      </span>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {children}
      </div>
    </div>
  );
}

export function ThemeCatalog({ themes }: { themes: CatalogTheme[] }) {
  const [filters, setFilters] = React.useState(NO_FILTERS);
  const [preview, setPreview] = React.useState<CatalogTheme | null>(null);
  const found = filterThemes(themes, filters);
  const { shown, remaining, showMore } = useShowMore(found, PAGE_SIZE, JSON.stringify(filters));

  return (
    <>
      <div className="space-y-4">
        <ChipRow label="Phong cách">
          {STYLE_FILTERS.map(({ value, label }) => (
            <Chip
              key={value}
              isOn={filters.style === value}
              onClick={() => setFilters((prev) => ({ ...prev, style: value }))}
            >
              {label}
            </Chip>
          ))}
        </ChipRow>
        <ChipRow label="Ngũ Hành">
          {THEME_NGU_HANH.map((value) => (
            <Chip
              key={value}
              isOn={filters.nguHanh === value}
              onClick={() =>
                setFilters((prev) => ({ ...prev, nguHanh: prev.nguHanh === value ? null : value }))
              }
            >
              <span aria-hidden="true" className={cn("h-2.5 w-2.5 rounded-full", NGU_HANH_DOTS[value])} />
              {THEME_TAG_LABELS[value]}
            </Chip>
          ))}
        </ChipRow>
        <ChipRow label="Gói">
          {PAID_TIERS.map((value) => (
            <Chip
              key={value}
              isOn={filters.tier === value}
              onClick={() =>
                setFilters((prev) => ({ ...prev, tier: prev.tier === value ? null : value }))
              }
            >
              {PACKAGE_NAMES[value]}
            </Chip>
          ))}
        </ChipRow>
      </div>

      <p aria-live="polite" className="mt-8 text-sm text-stone-600">
        {found.length} mẫu
      </p>

      {found.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center">
          <p className="text-stone-700">Chưa có mẫu nào khớp cả ba lựa chọn này.</p>
          <Button variant="outline" className="mt-4" onClick={() => setFilters(NO_FILTERS)}>
            Bỏ lọc, xem tất cả
          </Button>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-4">
          {shown.map((theme) => (
            <li key={theme.code}>
              <ThemeCard theme={theme} onPreview={() => setPreview(theme)}>
                <Link
                  href={getCreateWeddingHref(theme.code)}
                  className="py-2.5 underline underline-offset-4"
                >
                  Dùng mẫu này
                </Link>
              </ThemeCard>
            </li>
          ))}
        </ul>
      )}
      <ShowMoreButton remaining={remaining} onClick={showMore} />
      {preview && <QuickPreview theme={preview} onClose={() => setPreview(null)} />}
    </>
  );
}
