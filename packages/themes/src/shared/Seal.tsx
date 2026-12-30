import * as React from "react";

import type { SealMotif } from "../variant";

interface SealProps {
  motif: SealMotif;
  className?: string;
  /** The color of the wax. The picture on top only holds light and shade, so any color works. */
  waxClassName?: string;
  /** The same as a CSS color, for colors that come from a theme's variant. */
  wax?: string;
  /** Pressed into the wax, such as the couple's initials. */
  children?: React.ReactNode;
}

/** A wax seal with real relief, in the couple's own color. */
export function Seal({
  motif,
  className = "h-full w-full",
  waxClassName = "bg-(--hw-primary)",
  wax,
  children,
}: SealProps) {
  return (
    <span aria-hidden="true" className={`relative block ${className}`}>
      <span
        style={{ backgroundColor: wax }}
        className={`hw-seal-shape absolute inset-0 ${wax ? "" : waxClassName}`}
      />
      <img
        src={`/art/seal-${motif}.webp`}
        alt=""
        className="absolute inset-0 h-full w-full drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)]"
      />
      {children && (
        <span className="hw-emboss hw-display absolute inset-0 flex items-center justify-center">
          {children}
        </span>
      )}
    </span>
  );
}

export function getInitial(name: string): string {
  // Vietnamese given names come last: "Minh Anh" signs as A
  return name.trim().split(/\s+/).at(-1)?.charAt(0).toUpperCase() ?? "";
}
