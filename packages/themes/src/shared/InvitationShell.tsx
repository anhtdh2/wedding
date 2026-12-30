"use client";

import * as React from "react";
import { domAnimation, LazyMotion } from "framer-motion";
import type { OpeningStyle, SectionId, WeddingContent } from "../schema";
import { buildThemeCssVars, type WeddingThemeProps } from "../types";
import { ActionDock } from "./ActionDock";
import { AmbientLayer } from "./AmbientLayer";
import { AudioPlayer } from "./AudioPlayer";
import { Lightbox } from "./Lightbox";
import { MotionLevelProvider, useDetectedMotionLevel } from "./motion";
import { CurtainOpening } from "./openings/CurtainOpening";
import { EnvelopeOpening } from "./openings/EnvelopeOpening";
import { StarMapOpening } from "./openings/StarMapOpening";
import type { OpeningProps } from "./openings/types";
import { WaxSealOpening, type SealDesign } from "./openings/WaxSealOpening";
import { scrollToElement } from "./scroll";
import { RSVPModal } from "./RSVPModal";
import { VietQRModal } from "./VietQRModal";

export type ThemeSections = Record<SectionId, React.ComponentType>;

interface Invitation extends Pick<WeddingThemeProps, "data" | "guest" | "slug" | "wishes"> {
  isPreview: boolean;
  isDraft: boolean;
  openRsvp: () => void;
  openGift: () => void;
  openPhoto: (index: number) => void;
}

const InvitationContext = React.createContext<Invitation | null>(null);

export function useInvitation(): Invitation {
  const invitation = React.useContext(InvitationContext);
  if (!invitation) throw new Error("Theme sections must be rendered inside InvitationShell.");
  return invitation;
}

interface InvitationShellProps extends WeddingThemeProps {
  /** How this theme draws each section; the couple decides the order and which ones show. */
  sections: ThemeSections;
  seal: SealDesign;
  columnClassName?: string;
  /** Decoration that stays behind the whole page. */
  backdrop?: React.ReactNode;
}

type Dialog = { type: "rsvp" } | { type: "gift" } | { type: "photo"; index: number };

const OPENING_DURATION_MS = { full: 2000, light: 500, none: 0 };

const DRAFT_WATERMARK_ROWS = 4;

function Opening({ style, seal, ...props }: OpeningProps & { style: OpeningStyle; seal: SealDesign }) {
  if (style === "ENVELOPE") return <EnvelopeOpening {...props} />;
  if (style === "CURTAIN") return <CurtainOpening {...props} />;
  if (style === "STAR_MAP") return <StarMapOpening {...props} />;
  return <WaxSealOpening {...props} seal={seal} />;
}

function hasOpening(data: WeddingContent, isPreview: boolean, showOpening: boolean): boolean {
  return data.openingStyle !== "NONE" && (!isPreview || showOpening);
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
  const motionLevel = useDetectedMotionLevel();

  React.useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("open"), OPENING_DURATION_MS[motionLevel]);
    return () => clearTimeout(timer);
  }, [stage, motionLevel]);

  function playMusic() {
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
    audioRef.current?.pause();
    setIsPlaying(false);
  }

  function goToGuestbook() {
    const section = guestbookRef.current;
    if (!section) return;
    scrollToElement(section, motionLevel !== "none");
    section.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
  }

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
        <div
          style={buildThemeCssVars(data)}
          data-motion={motionLevel}
          className="relative min-h-(--hw-screen) w-full bg-(--hw-bg) [font-family:var(--hw-font-body)] break-words text-(--hw-text) selection:bg-(--hw-accent)/30"
        >
          {isDraft && <DraftMarks />}
          {data.musicUrl && <audio ref={audioRef} src={data.musicUrl} loop preload="none" />}
          {backdrop}

          {stage !== "open" && (
            <Opening
              style={data.openingStyle}
              seal={seal}
              data={data}
              guestName={guest?.name}
              isOpening={stage === "opening"}
              motionLevel={motionLevel}
              onOpen={handleOpen}
            />
          )}

          {stage !== "closed" && (
            <InvitationContext.Provider value={invitation}>
              <main
                // Room for the dock below the last line
                className={`@container relative mx-auto w-full overflow-x-clip pb-20 ${columnClassName}`}
              >
                {data.sectionOrder.map((sectionId) => {
                  const Section = sections[sectionId];
                  return (
                    data.enabledSections[sectionId] && (
                      <div key={sectionId} ref={sectionId === "guestbook" ? guestbookRef : undefined}>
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
                music={
                  <AudioPlayer
                    musicUrl={data.musicUrl}
                    isPlaying={isPlaying}
                    onToggle={handleToggleMusic}
                  />
                }
              />
            </InvitationContext.Provider>
          )}

          <RSVPModal
            open={dialog?.type === "rsvp"}
            onClose={closeDialog}
            slug={slug}
            defaultGuestName={guest?.name}
            guestCode={guest?.code}
            ceremonyMode={data.ceremonyMode}
            isPreview={isPreview || isDraft}
          />
          <VietQRModal
            open={dialog?.type === "gift"}
            onClose={closeDialog}
            accounts={data.vietQrData}
          />
          {dialog?.type === "photo" && (
            <Lightbox images={data.gallery} initialIndex={dialog.index} onClose={closeDialog} />
          )}
        </div>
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
            HAPPYWED • BẢN NHÁP XEM THỬ
          </p>
        ))}
      </div>
    </>
  );
}
