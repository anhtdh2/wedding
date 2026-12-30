"use client";

import * as React from "react";
import { Volume2, VolumeX } from "lucide-react";

interface AudioPlayerProps {
  musicUrl?: string;
  isPlaying: boolean;
  onToggle: () => void;
}

export function AudioPlayer({ musicUrl, isPlaying, onToggle }: AudioPlayerProps) {
  if (!musicUrl) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
      className="fixed right-4 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-lg backdrop-blur-md transition-transform active:scale-95"
    >
      {isPlaying ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5 opacity-75" />}
    </button>
  );
}
