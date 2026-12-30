import type { CatalogTheme } from "@/lib/catalog";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { getShortThemeName, getThemeBlurb, getThemePhoneImage } from "@/lib/theme-copy";
import { PhoneFrame } from "./PhoneFrame";

/** A theme as a phone. The phone itself is the button that opens the quick preview. */
export function ThemeCard({
  theme,
  onPreview,
  note,
  children,
}: {
  theme: CatalogTheme;
  onPreview: () => void;
  /** Replaces the line that describes the theme. */
  note?: string;
  children?: React.ReactNode;
}) {
  const name = getShortThemeName(theme.name);
  return (
    <article className="flex h-full flex-col">
      <button
        type="button"
        onClick={onPreview}
        aria-label={`Xem nhanh mẫu ${name}`}
        className="group block w-full rounded-[2.4rem] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
      >
        <PhoneFrame
          className="p-1 transition-transform duration-500 group-hover:-translate-y-1.5"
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
      <h3 className="mt-4 text-xl leading-tight [font-family:var(--font-display-serif)] sm:text-2xl">
        {name}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-stone-600">
        {note ?? getThemeBlurb(theme.code)}
      </p>
      <p className="mt-auto pt-2 text-sm text-stone-500">{getThemeTierLabel(theme.tier)}</p>
      <div className="flex flex-wrap items-center gap-x-5 text-sm font-medium">
        <button type="button" onClick={onPreview} className="py-2.5 underline underline-offset-4">
          Xem nhanh
        </button>
        {children}
      </div>
    </article>
  );
}
