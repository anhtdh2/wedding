import type { FlowerName } from "./flowers";

export { getFlowerHabit, type FlowerName } from "./flowers";

/** One painting. Give it a width and a place; `isMirrored` turns it toward the other side. */
export function Flower({
  name,
  isMirrored = false,
  isLazy = false,
  className = "",
}: {
  name: FlowerName;
  isMirrored?: boolean;
  isLazy?: boolean;
  className?: string;
}) {
  return (
    <img
      src={`/art/${name}.webp`}
      alt=""
      loading={isLazy ? "lazy" : undefined}
      className={`pointer-events-none absolute max-w-none ${isMirrored ? "-scale-x-100" : ""} ${className}`}
    />
  );
}
