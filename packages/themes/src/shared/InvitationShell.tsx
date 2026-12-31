"use client";

import * as React from "react";
import { domAnimation, LazyMotion } from "framer-motion";
import type { OpeningStyle, SectionId, WeddingContent } from "../schema";
import { buildThemeCssVars, type WeddingThemeProps } from "../types";
import { ActionDock } from "./ActionDock";
import { AmbientLayer } from "./AmbientLayer";
import { AudioPlayer } from "./AudioPlayer";
import { SONG_CARD_HEIGHT, SongCard } from "./SongCard";
import type { YouTubeControl } from "./YouTubeFrame";
import { Lightbox } from "./Lightbox";
import { MotionLevelProvider, RevealEffectProvider, useDetectedMotionLevel, type RevealEffect } from "./motion";
import { CurtainOpening } from "./openings/CurtainOpening";
import { EnvelopeOpening, type EnvelopeDesign } from "./openings/EnvelopeOpening";
import { MirrorOpening } from "./openings/MirrorOpening";
import { StarMapOpening } from "./openings/StarMapOpening";
import type { OpeningProps } from "./openings/types";
import { WaxSealOpening, type SealDesign } from "./openings/WaxSealOpening";
import { InvitationContext, type Invitation } from "./invitation-context";
import { scrollToElement } from "./scroll";
import { RSVPModal } from "./RSVPModal";
import { VietQRModal } from "./VietQRModal";
import { BRAND_NAME } from "../brand";
import { getYouTubeId } from "../songs";

export { useInvitation } from "./invitation-context";

export type ThemeSections = Record<SectionId, React.ComponentType>;

interface InvitationShellProps extends WeddingThemeProps {
  /** How this theme draws each section; the couple decides the order and which ones show. */
  sections: ThemeSections;
  seal: SealDesign;
  envelope?: EnvelopeDesign;
  /** The family's own cover, shown for the opening "SIGNATURE". */
  signature?: React.ComponentType<OpeningProps>;
  /** How the parts of this theme arrive while scrolling. */
  reveal?: RevealEffect;
  columnClassName?: string;
  /** Decoration that stays behind the whole page. */
  backdrop?: React.ReactNode;
}

type Dialog = { type: "rsvp" } | { type: "gift" } | { type: "photo"; index: number };

const OPENING_DURATION_MS = { full: 2000, light: 500, none: 0 };

const DRAFT_WATERMARK_ROWS = 4;

function Opening({
  style,
  seal,
  envelope,
  signature: Signature,
  ...props
}: OpeningProps & Pick<InvitationShellProps, "seal" | "envelope" | "signature"> & { style: OpeningStyle }) {
  if (style === "SIGNATURE" && Signature) return <Signature {...props} />;
  if (style === "ENVELOPE") return <EnvelopeOpening {...props} envelope={envelope} />;
  if (style === "MIRROR") return <MirrorOpening {...props} />;
  if (style === "CURTAIN") return <CurtainOpening {...props} />;
  if (style === "STAR_MAP") return <StarMapOpening {...props} />;
  return <WaxSealOpening {...props} seal={seal} />;
}

function hasOpening(data: WeddingContent, isPreview: boolean, showOpening: boolean): boolean {
  return data.openingStyle !== "NONE" && (!isPreview || showOpening);
}

/** The first screen belongs to the couple: the dock waits until most of it has scrolled away. */
const HERO_LEFT_RATIO = 0.4;

function findScroller(element: HTMLElement): HTMLElement | null {
  let node = element.parentElement;
  while (node && node !== document.body) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
    node = node.parentElement;
  }
  return null;
}

function useIsPastHero(isShown: boolean, hasHero: boolean) {
  const heroRef = React.useRef<HTMLDivElement | null>(null);
  const [isPastHero, setIsPastHero] = React.useState(false);
  React.useEffect(() => {
    if (!isShown) return;
    const hero = heroRef.current;
    // Without a hero nothing is worth keeping clear
    if (!hero || !hasHero) return setIsPastHero(true);
    const observer = new IntersectionObserver(
      ([entry]) => entry && setIsPastHero(entry.intersectionRatio < HERO_LEFT_RATIO),
      { root: findScroller(hero), threshold: [0, HERO_LEFT_RATIO, 0.6] },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isShown, hasHero]);
  return { heroRef, isPastHero };
}

/** Everything the themes share: opening cover, music, draft marks, dialogs and motion settings. */
export function InvitationShell({
  data,
  guest,
  slug,
  isPreview = false,
  isDraft = false,
  showOpening = false,
  wishes,
  sections,
  seal,
  envelope,
  signature,
  reveal = "rise",
  columnClassName = "max-w-[540px]",
  backdrop,
}: InvitationShellProps) {
  const [stage, setStage] = React.useState<"closed" | "opening" | "open">(
    hasOpening(data, isPreview, showOpening) ? "closed" : "open",
  );
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [dialog, setDialog] = React.useState<Dialog | null>(null);
  const guestbookRef = React.useRef<HTMLDivElement | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const songRef = React.useRef<YouTubeControl | null>(null);
  // Where on the page the song card lies; null while it is closed
  const [songTop, setSongTop] = React.useState<number | null>(null);
  const videoId = getYouTubeId(data.musicUrl);
  const motionLevel = useDetectedMotionLevel();
  const hasHero = !!data.enabledSections.hero && data.sectionOrder.includes("hero");
  const { heroRef, isPastHero } = useIsPastHero(stage !== "closed", hasHero);

  React.useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("open"), OPENING_DURATION_MS[motionLevel]);
    return () => clearTimeout(timer);
  }, [stage, motionLevel]);

  /** Puts the song card at the foot of what the visitor sees now, above the dock once that shows. */
  function openSong() {
    const root = rootRef.current;
    if (!root) return;
    const scroller = findScroller(root);
    const view = scroller?.clientHeight ?? window.innerHeight;
    const hidden = (scroller?.getBoundingClientRect().top ?? 0) - root.getBoundingClientRect().top;
    // A mockup may be drawn larger than it is laid out
    const scale = root.getBoundingClientRect().width / root.offsetWidth || 1;
    setSongTop(Math.max(0, hidden / scale + view - SONG_CARD_HEIGHT - (isPastHero ? 84 : 16)));
  }

  function closeSong() {
    setSongTop(null);
    setIsPlaying(false);
  }

  function playMusic() {
    if (videoId) {
      // The player reports by itself when it really plays
      if (songTop === null) openSong();
      else songRef.current?.play();
      return;
    }
    audioRef.current
      ?.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }

  function handleOpen() {
    setStage(motionLevel === "none" ? "open" : "opening");
    // Zalo and iOS only allow sound started directly by a tap
    playMusic();
  }

  function handleToggleMusic() {
    if (!isPlaying) return playMusic();
    if (videoId) return songRef.current?.pause();
    audioRef.current?.pause();
    setIsPlaying(false);
  }

  function goToGuestbook() {
    const section = guestbookRef.current;
    if (!section) return;
    scrollToElement(section, motionLevel !== "none");
    section.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
  }

  const sectionRefs: Partial<Record<SectionId, React.Ref<HTMLDivElement>>> = {
    hero: heroRef,
    guestbook: guestbookRef,
  };

  const invitation = React.useMemo<Invitation>(
    () => ({
      data,
      guest,
      slug,
      wishes,
      isPreview,
      isDraft,
      openRsvp: () => setDialog({ type: "rsvp" }),
      openGift: () => setDialog({ type: "gift" }),
      openPhoto: (index) => setDialog({ type: "photo", index }),
    }),
    [data, guest, slug, wishes, isPreview, isDraft],
  );
  const closeDialog = React.useCallback(() => setDialog(null), []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionLevelProvider value={motionLevel}>
       <RevealEffectProvider value={reveal}>
        <InvitationContext.Provider value={invitation}>
          <div
            ref={rootRef}
            style={buildThemeCssVars(data)}
            data-motion={motionLevel}
            className="relative min-h-(--hw-screen) w-full bg-(--hw-bg) [font-family:var(--hw-font-body)] break-words text-(--hw-text) selection:bg-(--hw-accent)/30"
          >
            {isDraft && <DraftMarks />}
            {data.musicUrl && !videoId && <audio ref={audioRef} src={data.musicUrl} loop preload="none" />}
            {backdrop}

            {stage !== "open" && (
              <Opening
                style={data.openingStyle}
                seal={seal}
                envelope={envelope}
                signature={signature}
                data={data}
                guestName={guest?.name}
                isOpening={stage === "opening"}
                motionLevel={motionLevel}
                onOpen={handleOpen}
              />
            )}

            {stage !== "closed" && (
              <>
                <main
                  // Room for the dock below the last line
                  className={`@container relative mx-auto w-full overflow-x-clip pb-20 shadow-[0_0_90px_-20px_rgb(0_0_0/0.35)] ${columnClassName}`}
                >
                  {data.sectionOrder.map((sectionId) => {
                    const Section = sections[sectionId];
                    return (
                      data.enabledSections[sectionId] && (
                        <div key={sectionId} ref={sectionRefs[sectionId]}>
                          <Section />
                        </div>
                      )
                    );
                  })}
                </main>
                <AmbientLayer effect={data.ambientEffect} />
                <ActionDock
                  onRsvp={data.enabledSections.rsvp ? invitation.openRsvp : undefined}
                  onWish={data.enabledSections.guestbook ? goToGuestbook : undefined}
                  onGift={data.enabledSections.weddingGift ? invitation.openGift : undefined}
                  isVisible={isPastHero}
                />
                <AudioPlayer
                  musicUrl={data.musicUrl}
                  isPlaying={isPlaying}
                  onToggle={handleToggleMusic}
                  className={`fixed right-4 z-30 ${isDraft ? "top-20" : "top-[max(1rem,env(safe-area-inset-top))]"}`}
                />
              </>
            )}

            {data.musicUrl && videoId && songTop !== null && (
              <SongCard
                musicUrl={data.musicUrl}
                videoId={videoId}
                top={songTop}
                controlRef={songRef}
                onPlayingChange={setIsPlaying}
                onClose={closeSong}
              />
            )}

            <RSVPModal open={dialog?.type === "rsvp"} onClose={closeDialog} />
            <VietQRModal
              open={dialog?.type === "gift"}
              onClose={closeDialog}
              accounts={data.vietQrData}
            />
            {dialog?.type === "photo" && (
              <Lightbox images={data.gallery} initialIndex={dialog.index} onClose={closeDialog} />
            )}
          </div>
        </InvitationContext.Provider>
       </RevealEffectProvider>
      </MotionLevelProvider>
    </LazyMotion>
  );
}

function DraftMarks() {
  return (
    <>
      <div className="sticky top-0 z-50 border-b border-amber-400/40 bg-amber-950 px-4 py-2 text-center text-[11px] font-medium text-amber-100">
        Đây là bản nháp. Xuất bản thiệp để bỏ dòng chữ mờ và nhận xác nhận của khách.
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-around overflow-hidden opacity-[0.09] select-none"
      >
        {Array.from({ length: DRAFT_WATERMARK_ROWS }, (_, row) => (
          <p
            key={row}
            className="-rotate-24 text-3xl font-bold tracking-[0.35em] whitespace-nowrap uppercase"
          >
            Bản nháp xem thử · {BRAND_NAME}
          </p>
        ))}
      </div>
    </>
  );
}
