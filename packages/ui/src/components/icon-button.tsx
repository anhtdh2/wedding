import * as React from "react";
import { cn } from "../utils";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** What the button does: the icon alone says nothing to a screen reader. */
  "aria-label": string;
  variant?: "soft" | "plain" | "glass";
}

const VARIANT_CLASSES: Record<NonNullable<IconButtonProps["variant"]>, string> = {
  soft: "bg-mist text-ink-2 hover:bg-fill hover:text-ink",
  plain: "text-ink-2 hover:bg-ink/6 hover:text-ink",
  glass: "glass text-ink shadow-card hover:bg-white",
};

/** One round, finger-sized button for every icon that stands without words. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = "soft", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-90 disabled:pointer-events-none disabled:opacity-35 [&_svg]:h-5 [&_svg]:w-5",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  ),
);
IconButton.displayName = "IconButton";
