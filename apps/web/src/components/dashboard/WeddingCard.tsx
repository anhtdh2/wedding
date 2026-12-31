import Link from "next/link";
import { ArrowUpRight, PenLine, Users } from "lucide-react";
import type { WeddingStatus } from "@happywed/database";
import type { CeremonyMode } from "@happywed/themes";
import { Badge, Button, Card } from "@happywed/ui";
import { getCheckoutLabel, PACKAGE_NAMES, toPackageTier } from "@/lib/package-tiers";
import { getRetentionLabel } from "@/lib/wedding-expiry";
import { WEDDING_STATUS_BADGES } from "@/lib/wedding-status";
import { DuplicateWeddingButton } from "./DuplicateWeddingButton";

export interface WeddingCardData {
  id: string;
  slug: string;
  status: WeddingStatus;
  packageTier: string;
  groomName: string;
  brideName: string;
  ceremonyMode: CeremonyMode;
  themeName: string;
  previewImage: string;
  guestCount: number;
  wishCount: number;
  expiresAt: Date | null;
  updatedAt: Date;
}

const CEREMONY_LABELS: Record<CeremonyMode, string> = {
  COMBINED: "Thiệp chung",
  GROOM_ONLY: "Nhà Trai",
  BRIDE_ONLY: "Nhà Gái",
};

const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function WeddingCard({ wedding }: { wedding: WeddingCardData }) {
  const coupleName = `${wedding.groomName} & ${wedding.brideName}`;
  const status = WEDDING_STATUS_BADGES[wedding.status];
  const packageTier = toPackageTier(wedding.packageTier);
  const retention = getRetentionLabel(wedding);
  const checkoutLabel = getCheckoutLabel(wedding);
  const isViewable = wedding.status !== "ARCHIVED";

  const guestsHref = `/dashboard/weddings/${wedding.id}/guests`;

  return (
    <Card className="flex flex-col overflow-hidden border-transparent transition-shadow duration-300 hover:shadow-lift">
      <div className="relative">
        <img
          src={wedding.previewImage}
          alt={`Mẫu ${wedding.themeName}`}
          loading="lazy"
          className="aspect-[1200/630] w-full bg-fill object-cover"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant={status.variant}>{status.label}</Badge>
          {packageTier !== "FREE" && <Badge variant="accent">{PACKAGE_NAMES[packageTier]}</Badge>}
        </div>
        {isViewable && (
          <a
            href={`/${wedding.slug}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Xem thiệp ${coupleName}`}
            title="Xem thiệp"
            className="glass absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-brand"
          >
            <ArrowUpRight className="h-5 w-5" />
          </a>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div>
          <h3 className="headline text-2xl leading-snug break-words">{coupleName}</h3>
          <p className="mt-1 text-sm text-ink-3">
            {wedding.themeName} · {CEREMONY_LABELS[wedding.ceremonyMode]}
          </p>
          <p className="mt-1 text-sm break-all text-ink-3">/{wedding.slug}</p>
        </div>

        <dl className="grid grid-cols-2 gap-2">
          <Link href={guestsHref} className="rounded-2xl bg-mist px-4 py-3 transition-colors hover:bg-fill">
            <dt className="text-xs text-ink-3">Khách mời</dt>
            <dd className="text-xl font-semibold tracking-[-0.02em] tabular-nums">{wedding.guestCount}</dd>
          </Link>
          <Link href={guestsHref} className="rounded-2xl bg-mist px-4 py-3 transition-colors hover:bg-fill">
            <dt className="text-xs text-ink-3">Lời chúc</dt>
            <dd className="text-xl font-semibold tracking-[-0.02em] tabular-nums">{wedding.wishCount}</dd>
          </Link>
        </dl>
        <p className="text-xs leading-relaxed text-ink-3">
          Cập nhật {DATE_FORMAT.format(wedding.updatedAt)}
          {retention && <span className="block">{retention}</span>}
        </p>

        <div className="mt-auto flex flex-wrap gap-2">
          {checkoutLabel && (
            <Button size="sm" variant="brand" asChild>
              <Link href={`/dashboard/weddings/${wedding.id}/checkout`}>{checkoutLabel}</Link>
            </Button>
          )}
          <Button size="sm" variant={checkoutLabel ? "secondary" : "primary"} asChild>
            <Link href={`/builder/${wedding.id}`}>
              <PenLine className="h-3.5 w-3.5" /> Chỉnh sửa
            </Link>
          </Button>
          <Button size="sm" variant="secondary" asChild>
            <Link href={guestsHref}>
              <Users className="h-3.5 w-3.5" /> Khách mời
            </Link>
          </Button>
          <DuplicateWeddingButton weddingId={wedding.id} coupleName={coupleName} />
        </div>
      </div>
    </Card>
  );
}
