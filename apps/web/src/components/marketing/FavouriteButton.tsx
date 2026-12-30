"use client";

import { Heart } from "lucide-react";
import { cn } from "@happywed/ui";
import { toggleFavourite, useFavourites } from "@/lib/favourites";

/** Keeps a theme among "Đã thích" in this browser. */
export function FavouriteButton({
  code,
  name,
  className,
}: {
  code: string;
  name: string;
  className?: string;
}) {
  const isLiked = useFavourites().includes(code);
  return (
    <button
      type="button"
      aria-pressed={isLiked}
      aria-label={`Thích mẫu ${name}`}
      onClick={() => toggleFavourite(code)}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-stone-900",
        className,
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-md ring-1 ring-stone-900/5 backdrop-blur-sm transition-transform active:scale-90">
        <Heart
          className={cn(
            "h-4.5 w-4.5 transition-colors",
            isLiked ? "fill-[#C8102E] text-[#C8102E]" : "text-stone-700",
          )}
        />
      </span>
    </button>
  );
}
