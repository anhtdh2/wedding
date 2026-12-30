import { Eye } from "lucide-react";
import { Badge } from "@happywed/ui";
import type { CatalogTheme } from "@/lib/catalog";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { getShortThemeName, getThemeBlurb, getThemePhoneImage } from "@/lib/theme-copy";
import { THEME_TAG_LABELS } from "@/lib/theme-tags";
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
          className="p-1.5 transition-transform duration-500 group-hover:-translate-y-1.5"
          screenClassName="aspect-[9/16]"
        >
          <img
            src={getThemePhoneImage(theme.code)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-top transition-[object-position] duration-1000 group-hover:object-bottom"
          />
          <span className="absolute right-2.5 bottom-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-stone-900 shadow-lg">
            <Eye className="h-4 w-4" />
          </span>
        </PhoneFrame>
      </button>
      <h3 className="mt-4 text-xl leading-tight [font-family:var(--font-display-serif)] sm:text-2xl">
        {name}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-stone-600">
        {note ?? getThemeBlurb(theme.code)}
      </p>
      <p className="mt-2 text-xs text-stone-500">
        {theme.styleTags.map((tag) => THEME_TAG_LABELS[tag] ?? tag).join(", ")}
        {theme.nguHanh.length > 0 &&
          `. Mệnh ${theme.nguHanh.map((item) => THEME_TAG_LABELS[item] ?? item).join(", ")}`}
        {theme.elements.length > 0 &&
          `. Cung ${theme.elements.map((item) => THEME_TAG_LABELS[item] ?? item).join(", ")}`}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
        <Badge variant={theme.tier === "COUTURE" ? "default" : "outline"}>
          {getThemeTierLabel(theme.tier)}
        </Badge>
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
