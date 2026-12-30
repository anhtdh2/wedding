"use client";

import * as React from "react";
import { Calendar, Gift, Heart, MapPin, Send } from "lucide-react";
import type { SectionId, WeddingContent } from "../schema";
import type { WeddingThemeProps } from "../types";
import { RSVPModal } from "./RSVPModal";
import { ThemeWrapper } from "./ThemeWrapper";
import { VietQRModal } from "./VietQRModal";

interface BaseThemeCanvasProps extends WeddingThemeProps {
  themeBadge: string;
  heroFrameClassName?: string;
}

const GALLERY_ASPECT_CLASSES: Record<WeddingContent["gallery"][number]["aspectRatio"], string> = {
  portrait: "aspect-[3/4]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
};

function formatCountdown(targetIso: string): { days: number; hours: number; minutes: number; seconds: number } {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function BaseThemeCanvas({
  data,
  guest,
  slug,
  isPreview = false,
  isDraft = false,
  showOpening = false,
  wishes = [],
  themeBadge,
  heroFrameClassName = "",
}: BaseThemeCanvasProps) {
  const isReadOnlyMode = isPreview || isDraft;
  const [rsvpOpen, setRsvpOpen] = React.useState(false);
  const [qrOpen, setQrOpen] = React.useState(false);
  const [activeSide, setActiveSide] = React.useState<"ALL" | "GROOM" | "BRIDE">("ALL");
  const [countdown, setCountdown] = React.useState(() =>
    formatCountdown(data.heroData.weddingDateIso),
  );
  const [wishName, setWishName] = React.useState(guest?.name ?? "");
  const [wishMessage, setWishMessage] = React.useState("");
  const [wishItems, setWishItems] = React.useState(wishes);
  const [wishNotice, setWishNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(formatCountdown(data.heroData.weddingDateIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [data.heroData.weddingDateIso]);

  async function handleWishSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!wishName.trim() || !wishMessage.trim()) return;
    if (isReadOnlyMode || !slug) {
      setWishItems((prev) => [
        {
          id: `preview-${Date.now()}`,
          guestName: wishName.trim(),
          message: wishMessage.trim(),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setWishMessage("");
      setWishNotice(
        isDraft
          ? "Bản nháp xem thử: Lời chúc sẽ được lưu sau khi thiệp xuất bản."
          : "Đã thêm vào bản xem thử.",
      );
      return;
    }

    try {
      const res = await fetch(`/api/v1/public/weddings/${encodeURIComponent(slug)}/wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName: wishName.trim(), message: wishMessage.trim() }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { id: string; guestName: string; message: string; isApproved: boolean; createdAt: string };
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setWishNotice(json.error?.message ?? "Không thể gửi lời chúc.");
      } else if (json.data) {
        if (json.data.isApproved) {
          setWishItems((prev) => [json.data!, ...prev]);
          setWishNotice("Cảm ơn lời chúc tốt đẹp của bạn!");
        } else {
          setWishNotice("Lời chúc đã được gửi và đang chờ cặp đôi duyệt hiển thị.");
        }
        setWishMessage("");
      }
    } catch {
      setWishNotice("Lỗi kết nối. Vui lòng thử lại.");
    }
  }

  const visibleEvents = data.events.filter((ev) => {
    if (data.ceremonyMode === "GROOM_ONLY") return ev.side === "GROOM";
    if (data.ceremonyMode === "BRIDE_ONLY") return ev.side === "BRIDE";
    if (activeSide === "ALL") return true;
    return ev.side === activeSide;
  });

  function renderSection(sectionId: SectionId) {
    if (!data.enabledSections[sectionId]) return null;

    switch (sectionId) {
      case "hero":
        return (
          <section
            key="hero"
            className={`relative flex min-h-[82dvh] flex-col justify-between px-6 py-12 text-center ${heroFrameClassName}`}
          >
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.35em] text-[var(--hw-muted)]">
                {themeBadge}
              </p>
              {data.heroData.astrologyBadge && (
                <p className="text-xs tracking-wider text-[var(--hw-accent)]">
                  {data.heroData.astrologyBadge}
                </p>
              )}
            </div>

            <div className="my-8 space-y-5">
              {data.heroData.coverImageUrl && (
                <div className="mx-auto aspect-[3/4] w-64 overflow-hidden rounded-t-full border border-[var(--hw-accent)]/40 shadow-xl">
                  <img
                    src={data.heroData.coverImageUrl}
                    alt={`${data.heroData.groomName} & ${data.heroData.brideName}`}
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              {guest?.name && (
                <p className="text-sm font-medium text-[var(--hw-accent)]">
                  Kính mời: {guest.name}
                </p>
              )}
              <h1 className="text-4xl font-light leading-tight tracking-wide [font-family:var(--hw-font-display)] sm:text-5xl">
                {data.heroData.groomName}
                <span className="my-1 block text-2xl text-[var(--hw-accent)]">&amp;</span>
                {data.heroData.brideName}
              </h1>
              <p className="mx-auto max-w-xs text-sm text-[var(--hw-muted)]">
                {data.heroData.tagline}
              </p>
            </div>

            <p className="text-sm font-medium tracking-[0.3em] text-[var(--hw-accent)]">
              {data.heroData.weddingDateLabel}
            </p>
          </section>
        );

      case "countdown":
        return (
          <section key="countdown" className="border-y border-white/10 px-6 py-10 text-center">
            <p className="mb-5 text-xs uppercase tracking-[0.3em] text-[var(--hw-muted)]">
              Đếm ngược ngày chung đôi
            </p>
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Ngày", value: countdown.days },
                { label: "Giờ", value: countdown.hours },
                { label: "Phút", value: countdown.minutes },
                { label: "Giây", value: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--hw-accent)]/25 bg-[var(--hw-surface)] py-3"
                >
                  {/* The server and the browser render at different seconds */}
                  <p
                    suppressHydrationWarning
                    className="text-2xl font-light [font-family:var(--hw-font-display)]"
                  >
                    {String(item.value).padStart(2, "0")}
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--hw-muted)]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case "loveStory":
        return (
          <section key="loveStory" className="px-6 py-12">
            <h2 className="mb-8 text-center text-2xl font-light tracking-wide [font-family:var(--hw-font-display)]">
              Chuyện Tình Yêu
            </h2>
            <div className="space-y-6 border-l border-[var(--hw-accent)]/40 pl-5">
              {data.loveStory.map((chapter) => (
                <article key={chapter.id} className="space-y-1.5">
                  <p className="text-xs uppercase tracking-widest text-[var(--hw-accent)]">
                    {chapter.dateLabel}
                  </p>
                  <h3 className="text-lg font-medium [font-family:var(--hw-font-display)]">
                    {chapter.title}
                  </h3>
                  {chapter.imageUrl && (
                    <img
                      src={chapter.imageUrl}
                      alt={chapter.title}
                      loading="lazy"
                      className="my-3 aspect-[3/4] w-full max-w-60 rounded-xl object-cover"
                    />
                  )}
                  <p className="text-sm leading-relaxed text-[var(--hw-muted)]">{chapter.story}</p>
                </article>
              ))}
            </div>
          </section>
        );

      case "eventInfo":
        return (
          <section key="eventInfo" className="px-6 py-12">
            <h2 className="mb-6 text-center text-2xl font-light tracking-wide [font-family:var(--hw-font-display)]">
              Thông Tin Hôn Lễ
            </h2>
            {data.ceremonyMode === "COMBINED" && data.events.length > 1 && (
              <div className="mb-6 flex justify-center gap-2">
                {[
                  { key: "ALL", label: "Cả hai lễ" },
                  { key: "BRIDE", label: "Nhà Gái" },
                  { key: "GROOM", label: "Nhà Trai" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveSide(tab.key as typeof activeSide)}
                    className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
                      activeSide === tab.key
                        ? "border-[var(--hw-accent)] bg-[var(--hw-primary)] text-white"
                        : "border-[var(--hw-accent)]/30 text-[var(--hw-muted)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-4">
              {visibleEvents.map((ev, index) => (
                <div
                  key={`${ev.side}-${index}`}
                  className="rounded-2xl border border-[var(--hw-accent)]/25 bg-[var(--hw-surface)] p-5"
                >
                  <p className="text-xs uppercase tracking-widest text-[var(--hw-accent)]">
                    {ev.title}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                    <Calendar className="h-4 w-4 text-[var(--hw-accent)]" />
                    {ev.timeLabel}
                  </p>
                  {ev.lunarDateLabel && (
                    <p className="mt-1 text-xs text-[var(--hw-muted)]">
                      (Tức ngày {ev.lunarDateLabel})
                    </p>
                  )}
                  <p className="mt-3 text-base font-medium">{ev.venueName}</p>
                  <p className="mt-1 flex items-start gap-2 text-sm text-[var(--hw-muted)]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hw-accent)]" />
                    <span>{ev.address}</span>
                  </p>
                  {ev.mapsUrl && (
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--hw-accent)] px-4 py-1.5 text-xs font-medium text-[var(--hw-accent)]"
                    >
                      Mở Google Maps
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        );

      case "gallery":
        if (data.gallery.length === 0) return null;
        return (
          <section key="gallery" className="px-6 py-12">
            <h2 className="mb-6 text-center text-2xl font-light tracking-wide [font-family:var(--hw-font-display)]">
              Album Kỷ Niệm
            </h2>
            <div className="grid grid-cols-2 items-start gap-3">
              {data.gallery.map((img) => (
                <figure key={img.id} className="overflow-hidden rounded-xl bg-[var(--hw-surface)]">
                  <img
                    src={img.thumbUrl ?? img.url}
                    alt={img.caption ?? "Ảnh cưới"}
                    loading="lazy"
                    className={`w-full object-cover ${GALLERY_ASPECT_CLASSES[img.aspectRatio]}`}
                  />
                  {img.caption && (
                    <figcaption className="px-3 py-2 text-center text-xs text-[var(--hw-muted)]">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        );

      case "rsvp":
        return (
          <section key="rsvp" className="px-6 py-10 text-center">
            <div className="rounded-2xl border border-[var(--hw-accent)]/30 bg-[var(--hw-surface)] p-6">
              <Heart className="mx-auto mb-3 h-6 w-6 text-[var(--hw-accent)]" />
              <h2 className="text-2xl font-light [font-family:var(--hw-font-display)]">
                Xác Nhận Tham Dự
              </h2>
              <p className="mt-2 text-sm text-[var(--hw-muted)]">
                Sự hiện diện của bạn là niềm hạnh phúc lớn nhất trong ngày trọng đại của chúng tôi.
              </p>
              <button
                type="button"
                onClick={() => setRsvpOpen(true)}
                className="mt-5 rounded-full bg-[var(--hw-primary)] px-6 py-2.5 text-sm font-medium text-white shadow-md"
              >
                Gửi phản hồi RSVP
              </button>
            </div>
          </section>
        );

      case "guestbook":
        return (
          <section key="guestbook" className="px-6 py-12">
            <h2 className="mb-6 text-center text-2xl font-light [font-family:var(--hw-font-display)]">
              Sổ Lưu Bút
            </h2>
            <form onSubmit={handleWishSubmit} className="space-y-3 rounded-2xl border border-[var(--hw-accent)]/25 bg-[var(--hw-surface)] p-4">
              <input
                required
                value={wishName}
                onChange={(e) => setWishName(e.target.value)}
                placeholder="Tên của bạn"
                className="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm outline-none"
              />
              <textarea
                required
                rows={3}
                value={wishMessage}
                onChange={(e) => setWishMessage(e.target.value)}
                placeholder="Gửi lời chúc phúc đến cô dâu & chú rể..."
                className="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm outline-none"
              />
              {wishNotice && <p className="text-xs text-[var(--hw-accent)]">{wishNotice}</p>}
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--hw-primary)] py-2.5 text-sm font-medium text-white"
              >
                <Send className="h-4 w-4" /> Gửi lời chúc
              </button>
            </form>

            {wishItems.length > 0 && (
              <div className="mt-5 space-y-3">
                {wishItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-current/10 bg-[var(--hw-surface)] p-4"
                  >
                    <p className="text-sm font-semibold">{item.guestName}</p>
                    <p className="mt-1 text-sm text-[var(--hw-muted)]">{item.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case "weddingGift":
        return (
          <section key="weddingGift" className="px-6 py-10 pb-16 text-center">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--hw-accent)] px-6 py-3 text-sm font-medium text-[var(--hw-accent)] transition-colors hover:bg-[var(--hw-accent)]/10"
            >
              <Gift className="h-4 w-4" />
              Mừng Cưới (VietQR)
            </button>
          </section>
        );
    }
  }

  return (
    <ThemeWrapper
      data={data}
      guestName={guest?.name}
      isPreview={isPreview}
      isDraft={isDraft}
      showOpening={showOpening}
    >
      {data.sectionOrder.map((sectionId) => renderSection(sectionId))}

      <RSVPModal
        open={rsvpOpen}
        onClose={() => setRsvpOpen(false)}
        slug={slug}
        defaultGuestName={guest?.name}
        guestCode={guest?.code}
        isPreview={isReadOnlyMode}
      />

      <VietQRModal open={qrOpen} onClose={() => setQrOpen(false)} accounts={data.vietQrData} />
    </ThemeWrapper>
  );
}
