"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { THEME_FAMILIES } from "@happywed/themes/families";
import { cn } from "@happywed/ui";
import { Select } from "@/components/shared/Select";
import { COLOR_FILTERS } from "@/lib/theme-search";

/*
 * The ways to find a theme, shared by the catalog and the picker of the editor.
 */

export function ThemeSearchField({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-3"
      />
      <input
        type="search"
        value={value}
        maxLength={60}
        aria-label="Tìm mẫu thiệp"
        placeholder="Tìm mẫu"
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-full border border-transparent bg-mist pr-11 pl-10.5 text-base text-ink outline-none placeholder:text-ink-3 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/12 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Xóa chữ đang tìm"
          onClick={() => onChange("")}
          className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center text-ink-2 hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/** One tap filters by a color, a second tap lets go of it. */
export function ColorDots({
  value,
  onChange,
  className,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Màu thiệp" className={cn("flex flex-wrap", className)}>
      {COLOR_FILTERS.map((color) => {
        const isOn = value === color.value;
        return (
          <button
            key={color.value}
            type="button"
            title={color.label}
            aria-label={color.label}
            aria-pressed={isOn}
            onClick={() => onChange(isOn ? null : color.value)}
            className="group flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-brand"
          >
            <span
              style={{ backgroundColor: color.dot }}
              className={cn(
                "h-7.5 w-7.5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14),inset_0_-5px_9px_-4px_rgb(0_0_0/0.28)] ring-offset-2 transition-transform duration-200",
                isOn ? "scale-90 ring-2 ring-ink" : "group-hover:scale-110",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

export function FilterSelect({
  label,
  allLabel,
  value,
  options,
  onChange,
}: {
  label: string;
  /** The first choice, which filters nothing. */
  allLabel: string;
  value: string | null;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string | null) => void;
}) {
  return (
    <Select
      aria-label={label}
      value={value ?? ""}
      onChange={(next) => onChange(next || null)}
      options={[{ value: "", label: allLabel }, ...options]}
      className={cn(
        "h-11 rounded-xl border bg-white pr-2.5 pl-3 text-sm",
        value ? "border-ink font-medium text-ink" : "border-line-strong text-ink-2",
      )}
    />
  );
}

export const FAMILY_OPTIONS = Object.entries(THEME_FAMILIES).map(([value, { label }]) => ({ value, label }));
