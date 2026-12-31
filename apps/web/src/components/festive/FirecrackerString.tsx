"use client";

import { cn } from "@happywed/ui";
import { celebrate } from "@/lib/celebrate";

const PAIRS = 9;
const STEP = 25;
const TOP = 44;

function Firecracker({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x="-6.5" y="0" width="13" height="37" rx="2.5" fill="url(#firecracker-red)" />
      <rect x="-6.5" y="4" width="13" height="4" fill="url(#firecracker-gold)" />
      <rect x="-6.5" y="29" width="13" height="4" fill="url(#firecracker-gold)" />
    </g>
  );
}

/** A string of firecrackers that hangs from the top of the page. Touch it and it goes off. */
export function FirecrackerString({ className }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Đốt pháo mừng"
      title="Chạm để đốt pháo"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        celebrate({ x: box.left + box.width / 2, y: box.top + box.height * 0.8 });
      }}
      className={cn(
        "swing origin-top cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-brand",
        className,
      )}
    >
      <svg viewBox="0 0 90 336" className="h-full w-full drop-shadow-[0_10px_10px_rgb(120_10_30/0.28)]">
        <defs>
          <linearGradient id="firecracker-red">
            <stop offset="0" stopColor="#9d0b22" />
            <stop offset="0.35" stopColor="#f0465a" />
            <stop offset="1" stopColor="#a90d26" />
          </linearGradient>
          <linearGradient id="firecracker-gold">
            <stop offset="0" stopColor="#b57d22" />
            <stop offset="0.35" stopColor="#ffe9a8" />
            <stop offset="1" stopColor="#bf8a2e" />
          </linearGradient>
        </defs>
        <path d={`M45 0V${TOP + PAIRS * STEP + 20}`} stroke="#c58b2b" strokeWidth="2" />
        {Array.from({ length: PAIRS }, (_, index) => (
          <g key={index}>
            <Firecracker x={43} y={TOP + index * STEP} angle={48 - (index % 2) * 7} />
            <Firecracker x={47} y={TOP + 8 + index * STEP} angle={-48 + (index % 2) * 7} />
          </g>
        ))}
        <rect x="27" y="12" width="36" height="36" rx="4" fill="#c8102e" stroke="#f1c878" strokeWidth="2" transform="rotate(45 45 30)" />
        <text x="45" y="37" textAnchor="middle" fontSize="19" fill="#ffe3a1">
          囍
        </text>
        <g stroke="#d9a441" strokeWidth="1.6">
          {[-7, -4, -1, 2, 5, 8].map((x) => (
            <path key={x} d={`M45 ${TOP + PAIRS * STEP + 20}q${x} 8 ${x} 40`} fill="none" />
          ))}
        </g>
        <circle cx="45" cy={TOP + PAIRS * STEP + 20} r="6" fill="url(#firecracker-gold)" />
      </svg>
    </button>
  );
}
