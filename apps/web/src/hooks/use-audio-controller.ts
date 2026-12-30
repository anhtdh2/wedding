"use client";

import * as React from "react";

export function useAudioController(src?: string) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);

  const playFromGesture = React.useCallback(async () => {
    if (!src || !audioRef.current) return;
    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, [src]);

  const toggle = React.useCallback(async () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      await playFromGesture();
    }
  }, [isPlaying, playFromGesture]);

  return { audioRef, isPlaying, playFromGesture, toggle };
}
