import * as React from "react";

/*
 * An envelope in layers, so that a card can sit between its back and its pocket. Paper color comes from
 * the parent's text color; the shading on top is only light and shade. All layers fill a 320:212 box.
 * Gradient ids are fixed because every envelope on a page shades the same way.
 */

const LAYER = "pointer-events-none absolute inset-0 h-full w-full overflow-visible";

export function EnvelopeBack() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 212" preserveAspectRatio="none" className={LAYER}>
      <rect width="320" height="212" rx="5" fill="currentColor" />
      <rect width="320" height="212" rx="5" fill="#000" opacity="0.26" />
    </svg>
  );
}

/** The flap, hanging closed. Turn it over with a transform around its top edge. */
export function EnvelopeFlap({ isOpen = false }: { isOpen?: boolean }) {
  const id = isOpen ? "hw-flap-open" : "hw-flap-closed";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 136"
      preserveAspectRatio="none"
      className="h-full w-full overflow-visible"
    >
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity={isOpen ? 0 : 0.16} />
        <stop offset="1" stopColor="#000" stopOpacity={isOpen ? 0.22 : 0.12} />
      </linearGradient>
      <g className={isOpen ? "" : "drop-shadow-[0_3px_4px_rgb(0_0_0/0.3)]"}>
        <path d="M2 0L143 124Q160 139 177 124L318 0Z" fill="currentColor" />
        <path d="M2 0L143 124Q160 139 177 124L318 0Z" fill={`url(#${id})`} />
      </g>
      <path
        d="M9 0L145 120Q160 133 175 120L311 0"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.16"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** The two side folds and the bottom one, in front of whatever is inside. */
export function EnvelopePocket() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 212" preserveAspectRatio="none" className={LAYER}>
      <linearGradient id="hw-pocket-l">
        <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="1" stopColor="#000" stopOpacity="0.18" />
      </linearGradient>
      <linearGradient id="hw-pocket-r">
        <stop offset="0" stopColor="#000" stopOpacity="0.2" />
        <stop offset="1" stopColor="#000" stopOpacity="0.03" />
      </linearGradient>
      <linearGradient id="hw-pocket-b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
        <stop offset="1" stopColor="#000" stopOpacity="0.07" />
      </linearGradient>
      <g className="drop-shadow-[0_-1px_3px_rgb(0_0_0/0.22)]">
        {[
          { d: "M0 2L152 112L0 210Q0 212 0 212Z", shade: "l" },
          { d: "M320 2L168 112L320 210Z", shade: "r" },
        ].map(({ d, shade }) => (
          <React.Fragment key={shade}>
            <path d={d} fill="currentColor" />
            <path d={d} fill={`url(#hw-pocket-${shade})`} />
          </React.Fragment>
        ))}
      </g>
      <g className="drop-shadow-[0_-2px_4px_rgb(0_0_0/0.28)]">
        <path d="M0 210L144 96Q160 84 176 96L320 210Q319 212 315 212H5Q1 212 0 210Z" fill="currentColor" />
        <path
          d="M0 210L144 96Q160 84 176 96L320 210Q319 212 315 212H5Q1 212 0 210Z"
          fill="url(#hw-pocket-b)"
        />
      </g>
    </svg>
  );
}
