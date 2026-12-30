/** Vietnamese wedding ornaments, drawn in the current text color. */

const CORNERS = [
  "top-0 left-0",
  "top-0 right-0 rotate-90",
  "right-0 bottom-0 rotate-180",
  "bottom-0 left-0 -rotate-90",
];

/** A double border whose corners are Indochine fretwork, laid over the nearest positioned parent. */
export function FretFrame({ className = "text-(--hw-accent)" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-3 ${className}`}>
      <div className="absolute inset-0 border border-current" />
      <div className="absolute inset-1.5 border border-current opacity-60" />
      {CORNERS.map((position) => (
        <svg
          key={position}
          viewBox="0 0 56 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={`absolute h-14 w-14 ${position}`}
        >
          <path d="M14 56V14H56M14 30H30V14M21 21H37V37H21ZM30 46V30H46" />
        </svg>
      ))}
    </div>
  );
}

const HALF_JOY = "M4 9H40M22 1V18M9 18H35M11 26H33V37H11ZM15 43V51M29 43V51M9 60H35V78H9Z";

/** Song hỷ, the double happiness of Vietnamese weddings. */
export function DoubleJoy({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      className={className}
    >
      <path d={HALF_JOY} />
      <path d={HALF_JOY} transform="translate(44 0)" />
      <path d="M1 52H87" />
    </svg>
  );
}
