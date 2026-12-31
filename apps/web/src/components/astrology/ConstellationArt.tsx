import { findConstellations } from "@happywed/themes/constellations";
import { cn } from "@happywed/ui";

/** The stars of a sign, joined by lines that draw themselves. Decoration. */
export function ConstellationArt({ name, className }: { name: string; className?: string }) {
  const { stars, lines } = findConstellations(name)[0]!;
  return (
    <svg key={name} aria-hidden="true" viewBox="-6 -6 112 112" className={cn("overflow-visible", className)}>
      {lines.map(([from, to], index) => {
        const [x1, y1] = stars[from]!;
        const [x2, y2] = stars[to]!;
        return (
          <line
            key={`${from}-${to}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            pathLength={1}
            stroke="currentColor"
            strokeOpacity={0.45}
            strokeWidth={0.5}
            className="star-line"
            style={{ animationDelay: `${300 + index * 130}ms` }}
          />
        );
      })}
      {stars.map(([cx, cy], index) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={index % 3 === 0 ? 1.9 : 1.3}
          fill="currentColor"
          className="star-dot"
          style={{ animationDelay: `${index * 90}ms` }}
        />
      ))}
    </svg>
  );
}
