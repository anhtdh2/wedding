import type { WeddingContent } from "../../schema";
import type { MotionLevel } from "../motion";

export interface OpeningProps {
  data: WeddingContent;
  guestName?: string;
  /** True from the tap until the cover has gone. */
  isOpening: boolean;
  motionLevel: MotionLevel;
  onOpen: () => void;
}
