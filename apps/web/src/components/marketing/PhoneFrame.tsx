import * as React from "react";
import { cn } from "@happywed/ui";

/** A phone with a hairline glass edge around its children. Set the width with `className`. */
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
        "rounded-[2.3rem] bg-white/55 p-1.5 shadow-[0_34px_60px_-26px_rgb(70_45_25/0.5)] ring-1 ring-stone-900/10 backdrop-blur-md",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden rounded-[1.95rem] bg-stone-200", screenClassName)}>
        {children}
      </div>
    </div>
  );
}
