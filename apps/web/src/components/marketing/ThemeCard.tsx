import { Check, Columns2 } from "lucide-react";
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
          className="group block w-full sheet rounded-[2rem] px-[13%] pt-[11%] text-left transition-shadow duration-300 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <span className="block overflow-hidden rounded-t-[1.6rem]">
            <PhoneFrame
              className={cn(
                "translate-y-2 rounded-t-[1.6rem] rounded-b-none p-1 pb-0 shadow-none transition-transform duration-500 ease-out-soft group-hover:translate-y-0",
                compare?.isOn && "bg-brand",
              )}
              screenClassName="aspect-[9/16] rounded-t-[1.35rem] rounded-b-none"
            >
              <img
                src={getThemePhoneImage(theme.code)}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-top transition-[object-position] duration-1000 group-hover:object-bottom"
              />
            </PhoneFrame>
          </span>
        </button>
        <FavouriteButton code={theme.code} name={name} className="absolute top-2 right-2" />
        {compare && (
          <button
            type="button"
            aria-pressed={compare.isOn}
            aria-label={`So sánh mẫu ${name}`}
            title="So sánh"
            disabled={compare.isFull && !compare.isOn}
            onClick={compare.onToggle}
            className={cn(
              "absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-30",
              compare.isOn ? "bg-brand text-white" : "glass text-ink-2 hover:text-ink",
            )}
          >
            {compare.isOn ? <Check className="h-4.5 w-4.5" /> : <Columns2 className="h-4.5 w-4.5" />}
          </button>
        )}
      </div>
      <h3 className="headline mt-4 text-[1.0625rem] leading-snug tracking-[-0.015em]">{name}</h3>
      <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-ink-3">{note ?? theme.blurb}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-2 text-sm">
        <span className="text-ink-3">{getThemeTierLabel(theme.tier)}</span>
        <span className="font-medium text-brand">{children}</span>
      </div>
    </article>
  );
}
