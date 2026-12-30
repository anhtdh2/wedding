import Link from "next/link";
import { CalendarClock, ExternalLink, MessageCircleHeart, PenLine, Rocket, Users } from "lucide-react";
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

  return (
    <Card className="flex flex-col overflow-hidden">
      <img
        src={wedding.previewImage}
        alt={`Mẫu ${wedding.themeName}`}
        loading="lazy"
        className="aspect-[1200/630] w-full bg-stone-100 object-cover"
      />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={status.variant}>{status.label}</Badge>
          {packageTier !== "FREE" && <Badge variant="accent">{PACKAGE_NAMES[packageTier]}</Badge>}
          <Badge variant="outline">{CEREMONY_LABELS[wedding.ceremonyMode]}</Badge>
        </div>

        <div>
          <h3 className="text-2xl font-light break-words [font-family:var(--font-display-serif)]">
            {coupleName}
          </h3>
          <p className="mt-0.5 text-sm text-stone-600">{wedding.themeName}</p>
          {isViewable ? (
            <a
              href={`/${wedding.slug}`}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-xs break-all text-stone-500 underline hover:text-stone-900"
            >
              /{wedding.slug}
            </a>
          ) : (
            <p className="mt-1 text-xs break-all text-stone-500">/{wedding.slug}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> {wedding.guestCount} khách mời
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircleHeart className="h-3.5 w-3.5" /> {wedding.wishCount} lời chúc
          </span>
          {retention && (
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" /> {retention}
            </span>
          )}
          <span>Cập nhật {DATE_FORMAT.format(wedding.updatedAt)}</span>
        </div>

        <div className="mt-auto flex flex-wrap gap-2 border-t border-stone-100 pt-4">
          {checkoutLabel && (
            <Button size="sm" asChild>
              <Link href={`/dashboard/weddings/${wedding.id}/checkout`}>
                <Rocket className="h-3.5 w-3.5" /> {checkoutLabel}
              </Link>
            </Button>
          )}
          <Button size="sm" variant="outline" asChild>
            <Link href={`/builder/${wedding.id}`}>
              <PenLine className="h-3.5 w-3.5" /> Chỉnh sửa
            </Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link href={`/dashboard/weddings/${wedding.id}/guests`}>
              <Users className="h-3.5 w-3.5" /> Khách mời
            </Link>
          </Button>
          {isViewable && (
            <Button size="sm" variant="outline" asChild>
              <a href={`/${wedding.slug}`} target="_blank" rel="noreferrer">
                <ExternalLink className="h-3.5 w-3.5" /> Xem thiệp
              </a>
            </Button>
          )}
          <DuplicateWeddingButton weddingId={wedding.id} coupleName={coupleName} />
        </div>
      </div>
    </Card>
  );
}
