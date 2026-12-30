"use client";

import * as React from "react";

interface AudioPlayerProps {
  musicUrl?: string;
  isPlaying: boolean;
  onToggle: () => void;
  className?: string;
}

const BARS = [0, 1, 2, 3];

/** The music button: a small piece of glass with bars that dance while the song plays. */
export function AudioPlayer({ musicUrl, isPlaying, onToggle, className = "" }: AudioPlayerProps) {
  if (!musicUrl) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
      aria-pressed={isPlaying}
      className={`hw-glass flex h-11 w-11 items-center justify-center gap-[3px] rounded-full transition-transform active:scale-95 ${className}`}
    >
      {BARS.map((bar) => (
        <span
          key={bar}
          data-playing={isPlaying}
          style={{ animationDelay: `${bar * -0.37}s` }}
          className="hw-music-bar h-3.5 w-[1.5px] rounded-full bg-current"
        />
      ))}
    </button>
  );
}
