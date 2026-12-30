import * as React from "react";

/** An old gilded mirror. Its children fill the oval glass; its height follows its width, 3:4. */
export function MirrorFrame({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`relative aspect-3/4 ${className}`}>
      <div className="absolute inset-[7%_8%] overflow-hidden rounded-[50%]">
        {children}
        {/* The glass sits deeper than the frame */}
        <span className="pointer-events-none absolute inset-0 rounded-[50%] shadow-[inset_0_8px_22px_rgb(0_0_0/0.5)]" />
      </div>
      <div className="pointer-events-none absolute inset-0 drop-shadow-[0_18px_22px_rgb(40_25_10/0.4)]">
        <span className="hw-mirror-shape hw-gold absolute inset-0" />
        <img src="/art/frame.webp" alt="" className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
