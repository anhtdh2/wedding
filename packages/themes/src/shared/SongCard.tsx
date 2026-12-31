"use client";

import * as React from "react";
import { X } from "lucide-react";
import { findSong } from "../songs";
import { YouTubeFrame, type YouTubeControl } from "./YouTubeFrame";

export const SONG_CARD_HEIGHT = 252;

/**
 * The couple's song, playing from its official video. The card lies on the page where it was started and scrolls
 * away with it, so the song goes on without covering what the guest reads. YouTube asks for a player of at least
 * 200 by 200 that is in view when it starts.
 */
export function SongCard({
  musicUrl,
  videoId,
  top,
  controlRef,
  onPlayingChange,
  onClose,
}: {
  musicUrl: string;
  videoId: string;
  top: number;
  controlRef: React.RefObject<YouTubeControl | null>;
  onPlayingChange: (isPlaying: boolean) => void;
  onClose: () => void;
}) {
  const song = findSong(musicUrl);
  const title = song?.title ?? "Bài hát của tụi mình";
  return (
    <div style={{ top }} className="@container pointer-events-none absolute inset-x-0 z-45 flex justify-end px-4">
      <section
        aria-label={`Bài hát: ${title}`}
        className="hw-glass pointer-events-auto w-[214px] rounded-[1.25rem] p-1.5 transition-[opacity,translate,scale] duration-500 @4xl:w-[332px] starting:translate-y-8 starting:scale-90 starting:opacity-0"
      >
        <header className="flex h-10 items-center gap-1 pl-2">
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[0.8125rem] font-semibold">{title}</span>
            {song && <span className="block truncate text-xs opacity-75">{song.artist}</span>}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài hát"
            className="flex h-10 w-9 shrink-0 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <YouTubeFrame
          videoId={videoId}
          title={`${title}, video trên YouTube`}
          controlRef={controlRef}
          onPlayingChange={onPlayingChange}
          className="h-[200px] w-full rounded-[0.9rem] bg-black"
        />
      </section>
    </div>
  );
}
