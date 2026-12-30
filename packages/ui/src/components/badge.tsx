import * as React from "react";
import { cn } from "../utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "outline" | "success" | "warning";
}

const BADGE_VARIANTS: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-stone-900 text-stone-50",
  accent: "bg-amber-100 text-amber-900 border border-amber-200",
  outline: "border border-stone-300 text-stone-700 bg-transparent",
  success: "bg-emerald-100 text-emerald-900 border border-emerald-200",
  warning: "bg-orange-100 text-orange-900 border border-orange-200",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        BADGE_VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
