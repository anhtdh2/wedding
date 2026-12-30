"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { THEME_FAMILIES } from "@happywed/themes/families";
import { cn } from "@happywed/ui";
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
        className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-500"
      />
      <input
        type="search"
        value={value}
        maxLength={60}
        aria-label="Tìm mẫu thiệp"
        placeholder="Tìm: áo dài, vòm, biển..."
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-full border border-stone-300 bg-white pr-11 pl-10.5 text-base text-stone-900 outline-none placeholder:text-stone-500 focus:border-stone-900 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Xóa chữ đang tìm"
          onClick={() => onChange("")}
          className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center text-stone-600 hover:text-stone-900"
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
            className="group flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-stone-900"
          >
            <span
              style={{ backgroundColor: color.dot }}
              className={cn(
                "h-7.5 w-7.5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14),inset_0_-5px_9px_-4px_rgb(0_0_0/0.28)] ring-offset-2 transition-transform duration-200",
                isOn ? "scale-90 ring-2 ring-stone-900" : "group-hover:scale-110",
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
    <select
      aria-label={label}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value || null)}
      className={cn(
        "h-11 max-w-full min-w-0 cursor-pointer rounded-full border bg-white pr-2 pl-3 text-sm text-ellipsis outline-none sm:px-3.5 focus-visible:border-stone-900",
        value ? "border-stone-900 font-medium text-stone-900" : "border-stone-300 text-stone-700",
      )}
    >
      <option value="">{allLabel}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export const FAMILY_OPTIONS = Object.entries(THEME_FAMILIES).map(([value, { label }]) => ({ value, label }));
