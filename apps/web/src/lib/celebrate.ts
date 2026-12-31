export interface Popper {
  /** Where the paper flies from, in pixels of the window. */
  x: number;
  y: number;
  /** Direction in degrees, 0 to the right and 90 straight up. */
  angle: number;
}

type Listener = (poppers: Popper[]) => void;

const listeners = new Set<Listener>();

export function onCelebrate(listener: Listener): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Fires paper poppers over the page: from the given spot, or from both lower corners of the window. */
export function celebrate(spot?: { x: number; y: number }) {
  const { innerWidth: width, innerHeight: height } = window;
  const poppers = spot
    ? [65, 90, 115].map((angle) => ({ ...spot, angle }))
    : [
        { x: 0, y: height * 0.85, angle: 62 },
        { x: width, y: height * 0.85, angle: 118 },
      ];
  for (const listener of listeners) listener(poppers);
}
