const SIGNS = "♈♉♊♋♌♍♎♏♐♑♒♓";
/** Kim, Mộc, Thủy, Hỏa, Thổ. */
const NGU_HANH_COLORS = ["#C9CCD1", "#4F7A54", "#2F5D8C", "#C2452D", "#C08A3E"];

function pointAt(turn: number, radius: number): [x: string, y: string] {
  const angle = (turn - 0.25) * 2 * Math.PI;
  return [(Math.cos(angle) * radius).toFixed(2), (Math.sin(angle) * radius).toFixed(2)];
}

/** Decoration: the twelve signs turning slowly around the five elements. */
export function ZodiacWheel({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-100 -100 200 200" className={`text-stone-700 ${className}`}>
      <g className="animate-[spin_120s_linear_infinite] motion-reduce:animate-none">
        <circle r="97" fill="none" stroke="currentColor" strokeWidth="0.5" />
        <circle r="70" fill="none" stroke="currentColor" strokeWidth="0.3" />
        {[...SIGNS].map((sign, index) => {
          const turn = index / SIGNS.length;
          const [x, y] = pointAt(turn, 83.5);
          const [x1, y1] = pointAt(turn + 1 / 24, 70);
          const [x2, y2] = pointAt(turn + 1 / 24, 97);
          return (
            <g key={sign}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="0.3" />
              <text
                transform={`translate(${x} ${y}) rotate(${turn * 360})`}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13"
                fill="currentColor"
              >
                {/* U+FE0E asks for the plain letter, not the emoji */}
                {`${sign}\uFE0E`}
              </text>
            </g>
          );
        })}
      </g>
      <polygon
        points={[0, 2, 4, 1, 3].map((index) => pointAt(index / 5, 42).join(",")).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.3"
      />
      {NGU_HANH_COLORS.map((color, index) => {
        const [cx, cy] = pointAt(index / 5, 42);
        return <circle key={color} cx={cx} cy={cy} r="11" fill={color} />;
      })}
    </svg>
  );
}
