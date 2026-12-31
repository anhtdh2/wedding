import { FallingPetals } from "./FallingPetals";
import { PaperPoppers } from "./PaperPoppers";

/**
 * What the site stands in front of: warm light that keeps moving, with petals and firecracker paper in it.
 * `calm` is for pages where people work: the light, and only a few petals.
 */
export function WeddingBackdrop({ mood = "festive" }: { mood?: "festive" | "calm" }) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#fff7f3]">
        <div className="glow glow-rose" />
        <div className="glow glow-gold" />
        <div className="glow glow-blush" />
        <div className="glow glow-peach" />
        <FallingPetals density={mood === "calm" ? 0.3 : 1} />
      </div>
      <PaperPoppers />
    </>
  );
}
