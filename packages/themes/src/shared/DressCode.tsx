"use client";

import * as React from "react";
import { useInvitation } from "./InvitationShell";

/** The colors guests are asked to wear. Renders nothing until the couple picks some. */
export function DressCode({
  className = "",
  titleClassName = "hw-display text-2xl leading-snug",
}: {
  className?: string;
  titleClassName?: string;
}) {
  const { dressCode } = useInvitation().data;
  if (!dressCode) return null;

  return (
    <div className={`text-center ${className}`}>
      <h3 className={titleClassName}>{dressCode.title}</h3>
      <ul aria-label="Màu trang phục gợi ý" className="mt-4 flex justify-center -space-x-2">
        {dressCode.colors.map((color, index) => (
          <li
            key={index}
            style={{ backgroundColor: color }}
            className="h-12 w-12 rounded-full border-2 border-(--hw-bg) shadow-md ring-1 ring-(--hw-text)/15"
          />
        ))}
      </ul>
      {dressCode.note && (
        <p className="mx-auto mt-4 max-w-[36ch] text-sm leading-relaxed text-balance whitespace-pre-line text-(--hw-muted)">
          {dressCode.note}
        </p>
      )}
    </div>
  );
}
