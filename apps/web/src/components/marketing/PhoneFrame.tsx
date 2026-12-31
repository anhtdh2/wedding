import * as React from "react";
import { cn } from "@happywed/ui";

/** A phone with a thin dark edge around its children. Set the width with `className`. */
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
        "rounded-[2.4rem] bg-[#1b1b1d] p-[5px] shadow-[inset_0_0_0_1.5px_#55555a,0_36px_60px_-32px_rgb(0_0_0/0.45)]",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden rounded-[2.1rem] bg-fill", screenClassName)}>
        {children}
      </div>
    </div>
  );
}
