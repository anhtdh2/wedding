/** Vietnamese wedding ornaments, drawn in the current text color. */

const CORNERS = [
  "top-0 left-0",
  "top-0 right-0 rotate-90",
  "right-0 bottom-0 rotate-180",
  "bottom-0 left-0 -rotate-90",
];

/** Two hairlines whose corners curve inward, like an old printed card. Laid over the nearest positioned parent. */
export function CardFrame({ className = "text-(--hw-accent)" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-3 ${className}`}>
      <span className="absolute inset-x-6 top-0 h-px bg-current" />
      <span className="absolute inset-x-6 bottom-0 h-px bg-current" />
      <span className="absolute inset-y-6 left-0 w-px bg-current" />
      <span className="absolute inset-y-6 right-0 w-px bg-current" />
      <span className="absolute inset-x-8 top-1.5 h-px bg-current opacity-45" />
      <span className="absolute inset-x-8 bottom-1.5 h-px bg-current opacity-45" />
      <span className="absolute inset-y-8 left-1.5 w-px bg-current opacity-45" />
      <span className="absolute inset-y-8 right-1.5 w-px bg-current opacity-45" />
      {CORNERS.map((position) => (
        <svg
          key={position}
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          className={`absolute h-8 w-8 ${position}`}
        >
          <path d="M24 .5A23.5 23.5 0 0 1 .5 24" />
          <path d="M32 6.5A25.5 25.5 0 0 1 6.5 32" opacity="0.45" />
        </svg>
      ))}
    </div>
  );
}

/** Song hỷ, the double happiness of Vietnamese weddings. Set its height; it is square. */
export function DoubleJoy({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`hw-joy block aspect-square bg-current ${className}`} />;
}
