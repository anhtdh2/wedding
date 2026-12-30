"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import type { WeddingContent } from "../schema";
import { buildThemeCssVars } from "../types";
import { AudioPlayer } from "./AudioPlayer";

interface ThemeWrapperProps {
  data: WeddingContent;
  guestName?: string;
  isPreview?: boolean;
  isDraft?: boolean;
  showOpening?: boolean;
  children: React.ReactNode;
}

export function ThemeWrapper({
  data,
  guestName,
  isPreview = false,
  isDraft = false,
  showOpening = false,
  children,
}: ThemeWrapperProps) {
  const [opened, setOpened] = React.useState(
    data.openingStyle === "NONE" || (isPreview && !showOpening),
  );
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isLowPower =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    setReducedMotion(media.matches || isLowPower);
  }, []);

  function handleOpenInvitation() {
    setOpened(true);
    // Zalo/iOS safe audio policy: start playback strictly inside user gesture handler
    if (data.musicUrl && audioRef.current) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }

  function handleToggleAudio() {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }

  const openingLabel =
    data.openingStyle === "STAR_MAP"
      ? "Chạm để mở bầu trời kỷ niệm"
      : data.openingStyle === "ENVELOPE"
        ? "Mở phong bì thiệp cưới"
        : "Chạm dấu sáp để mở thiệp";

  return (
    <div
      style={buildThemeCssVars(data)}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      className="relative min-h-[100dvh] w-full bg-[var(--hw-bg)] text-[var(--hw-text)] [font-family:var(--hw-font-body)] selection:bg-[var(--hw-accent)]/30"
    >
      {isDraft && (
        <>
          <div className="sticky top-0 z-50 border-b border-amber-400/40 bg-amber-950/95 px-4 py-2 text-center text-[11px] font-medium tracking-wider text-amber-100 backdrop-blur-sm">
            BẢN NHÁP XEM THỬ — HAPPYWED.VN • Nâng cấp gói để gỡ watermark và mở RSVP chính thức
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-around overflow-hidden opacity-[0.09] select-none"
          >
            {Array.from({ length: 4 }).map((_, idx) => (
              <p
                key={idx}
                className="-rotate-24 whitespace-nowrap text-3xl font-bold tracking-[0.35em] uppercase"
              >
                HAPPYWED DRAFT • BẢN NHÁP XEM THỬ
              </p>
            ))}
          </div>
        </>
      )}

      {data.musicUrl && <audio ref={audioRef} src={data.musicUrl} loop preload="none" />}

      {!opened ? (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
          <div className="mx-auto max-w-sm space-y-6">
            <p className="text-xs uppercase tracking-[0.35em] text-[var(--hw-muted)]">
              Trân trọng kính mời
            </p>
            {guestName && (
              <p className="text-lg font-medium text-[var(--hw-accent)]">
                Kính mời {guestName}
              </p>
            )}
            <h1 className="text-4xl font-light tracking-wide [font-family:var(--hw-font-display)] sm:text-5xl">
              {/* Break between the two names, not inside one */}
              <span className="inline-block">{data.heroData.groomName}</span>
              <span className="mx-3 text-[var(--hw-accent)]">&amp;</span>
              <span className="inline-block">{data.heroData.brideName}</span>
            </h1>
            <p className="text-sm tracking-[0.2em] text-[var(--hw-muted)]">
              {data.heroData.weddingDateLabel}
            </p>
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--hw-accent)] bg-[var(--hw-primary)] px-7 py-3 text-sm font-medium text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              {openingLabel}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mx-auto w-full max-w-[460px] shadow-2xl md:max-w-[540px]">
            {children}
          </div>
          <AudioPlayer
            musicUrl={data.musicUrl}
            isPlaying={isPlaying}
            onToggle={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
}
