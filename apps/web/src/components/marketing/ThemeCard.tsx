import { cn } from "@happywed/ui";
import type { CatalogTheme } from "@/lib/catalog";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { getShortThemeName, getThemePhoneImage } from "@/lib/theme-copy";
import { FavouriteButton } from "./FavouriteButton";
import { PhoneFrame } from "./PhoneFrame";

/** A theme as a phone. The phone itself is the button that opens the quick preview. */
export function ThemeCard({
  theme,
  onPreview,
  note,
  compare,
  children,
}: {
  theme: CatalogTheme;
  onPreview: () => void;
  /** Replaces the line that describes the theme. */
  note?: string;
  /** Present where themes can be put side by side. */
  compare?: { isOn: boolean; isFull: boolean; onToggle: () => void };
  children?: React.ReactNode;
}) {
  const name = getShortThemeName(theme.name);
  return (
    <article className="flex h-full flex-col">
      <div className="relative">
        <button
          type="button"
          onClick={onPreview}
          aria-label={`Xem nhanh mẫu ${name}`}
          className="group block w-full rounded-[2.4rem] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
        >
          <PhoneFrame
            className={cn(
              "p-1 transition-transform duration-500 group-hover:-translate-y-1.5",
              compare?.isOn && "ring-2 ring-[#A3192B]",
            )}
            screenClassName="aspect-[9/16]"
          >
            <img
              src={getThemePhoneImage(theme.code)}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-top transition-[object-position] duration-1000 group-hover:object-bottom"
            />
          </PhoneFrame>
        </button>
        <FavouriteButton code={theme.code} name={name} className="absolute top-2.5 right-2.5" />
      </div>
      <h3 className="mt-4 text-xl leading-tight [font-family:var(--font-display-serif)] sm:text-2xl">
        {name}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-stone-600">
        {note ?? theme.blurb}
      </p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-2 text-sm text-stone-500">
        <span>{getThemeTierLabel(theme.tier)}</span>
        {compare && (
          <label
            className={cn(
              "flex min-h-11 items-center gap-2",
              compare.isFull && !compare.isOn ? "text-stone-400" : "cursor-pointer text-stone-700",
            )}
          >
            <input
              type="checkbox"
              checked={compare.isOn}
              disabled={compare.isFull && !compare.isOn}
              onChange={compare.onToggle}
              aria-label={`So sánh mẫu ${name}`}
              className="h-4 w-4 accent-[#A3192B]"
            />
            So sánh
          </label>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 text-sm font-medium">
        <button type="button" onClick={onPreview} className="py-2.5 underline underline-offset-4">
          Xem nhanh
        </button>
        {children}
      </div>
    </article>
  );
}
