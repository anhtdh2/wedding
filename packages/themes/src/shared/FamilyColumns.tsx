"use client";

import * as React from "react";
import { useInvitation } from "./InvitationShell";

/** The two families side by side, as on a printed card. Renders nothing until parents are entered. */
export function FamilyColumns({
  className = "",
  labelClassName,
}: {
  className?: string;
  labelClassName: string;
}) {
  const { families } = useInvitation().data;
  const sides = [
    { label: "Nhà Trai", parents: families?.groomParents.trim() },
    { label: "Nhà Gái", parents: families?.brideParents.trim() },
  ].filter((side) => side.parents);
  if (sides.length === 0) return null;

  return (
    <div className={`flex divide-x divide-(--hw-accent)/50 text-center ${className}`}>
      {sides.map((side) => (
        <div key={side.label} className="min-w-0 flex-1 px-2">
          <p className={labelClassName}>{side.label}</p>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line">{side.parents}</p>
        </div>
      ))}
    </div>
  );
}
