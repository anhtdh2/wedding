"use client";

import * as React from "react";

interface AudioPlayerProps {
  musicUrl?: string;
  isPlaying: boolean;
  onToggle: () => void;
}

/** The music button: a vinyl record that turns while the song plays. */
export function AudioPlayer({ musicUrl, isPlaying, onToggle }: AudioPlayerProps) {
  if (!musicUrl) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
      aria-pressed={isPlaying}
      className="relative h-14 w-14 shrink-0 rounded-full shadow-lg transition-transform active:scale-95"
    >
      <span
        data-playing={isPlaying}
        className="hw-vinyl flex h-full w-full items-center justify-center rounded-full"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-(--hw-primary) ring-1 ring-white/30">
          <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
        </span>
      </span>
      {/* The tone arm rests beside the record until the music starts */}
      <svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        fill="none"
        stroke="#E7E5E4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`absolute inset-0 origin-[50px_6px] drop-shadow transition-transform duration-500 ${
          isPlaying ? "" : "-rotate-24"
        }`}
      >
        <circle cx="50" cy="6" r="3" fill="#E7E5E4" stroke="none" />
        <path d="M50 6L47 24L39 32" />
      </svg>
    </button>
  );
}
