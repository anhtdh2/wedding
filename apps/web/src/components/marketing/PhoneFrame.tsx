import * as React from "react";
import { cn } from "@happywed/ui";

/** A phone drawn around its children. Set the width with `className`. */
export function PhoneFrame({
  className,
  screenClassName = "aspect-[390/844]",
  children,
}: {
  className?: string;
  screenClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[2.4rem] bg-stone-900 p-2 shadow-[0_30px_60px_-20px_rgb(28_25_23/0.45)] ring-1 ring-white/15",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden rounded-[1.95rem] bg-stone-200", screenClassName)}>
        {children}
      </div>
    </div>
  );
}
