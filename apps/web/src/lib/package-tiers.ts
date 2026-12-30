import type { WeddingStatus } from "@happywed/database";

export type PackageTier = "FREE" | "SIGNATURE" | "COUTURE";
export type PaidTier = Exclude<PackageTier, "FREE">;

export const PAID_TIERS = ["SIGNATURE", "COUTURE"] as const satisfies readonly PaidTier[];

export const PACKAGE_PRICES_VND: Record<PaidTier, number> = {
  SIGNATURE: 499_000,
  COUTURE: 1_990_000,
};

export const PACKAGE_NAMES: Record<PackageTier, string> = {
  FREE: "Bản nháp",
  SIGNATURE: "Signature",
  COUTURE: "Couture",
};

export const PACKAGE_FEATURES: Record<PaidTier, string[]> = {
  SIGNATURE: [
    "Gỡ toàn bộ watermark",
    "Link cá nhân hóa ?g={code} & quản lý khách mời",
    "Sổ lưu bút, đếm ngược, VietQR Nhà Trai/Nhà Gái",
    "Thanh toán nhanh qua QR Admin",
  ],
  COUTURE: [
    "Toàn bộ quyền lợi gói Signature",
    "Mở khóa mẫu Haute Couture & hiệu ứng nâng cao",
    "Hỗ trợ biên tập nội dung & ảnh cưới trực tiếp",
    "Lưu giữ kỷ niệm vĩnh viễn",
  ],
};

export const COUTURE_REQUIRED_MESSAGE =
  "Mẫu Couture yêu cầu gói Couture (1.990.000đ) để xuất bản.";

const TIER_RANKS: Record<PackageTier, number> = { FREE: 0, SIGNATURE: 1, COUTURE: 2 };

const IMAGE_QUOTAS: Record<PackageTier, number> = {
  FREE: 6,
  SIGNATURE: 25,
  COUTURE: 60,
};

const THEME_TIER_LABELS: Record<string, string> = {
  STANDARD: "Standard",
  SIGNATURE: "Signature 499k khi xuất bản",
  COUTURE: "Couture 1.990k khi xuất bản",
};

/** Tiers are plain text in the database; an unknown one gives the fewest rights. */
export function toPackageTier(value: string): PackageTier {
  return Object.hasOwn(TIER_RANKS, value) ? (value as PackageTier) : "FREE";
}

/** Most album photos an invitation may hold. */
export function getImageQuota(packageTier: string): number {
  return IMAGE_QUOTAS[toPackageTier(packageTier)];
}

export function getThemeTierLabel(tier: string): string {
  return THEME_TIER_LABELS[tier] ?? tier;
}

export function includesPackage(owned: string, wanted: PackageTier): boolean {
  return TIER_RANKS[toPackageTier(owned)] >= TIER_RANKS[wanted];
}

export function getHighestTier(tiers: string[]): PackageTier {
  return tiers
    .map(toPackageTier)
    .reduce((best, tier) => (TIER_RANKS[tier] > TIER_RANKS[best] ? tier : best), "FREE");
}

/** Whether an invitation of this theme may go live with this package. */
export function canPublishTheme(packageTier: string, themeTier: string): boolean {
  return includesPackage(packageTier, themeTier === "COUTURE" ? "COUTURE" : "SIGNATURE");
}

/** Drafts may try every theme. A live invitation may only use those its package covers. */
export function isThemeLocked(
  wedding: { status: WeddingStatus; packageTier: string },
  themeTier: string,
): boolean {
  return (
    wedding.status === "PUBLISHED" &&
    themeTier === "COUTURE" &&
    !canPublishTheme(wedding.packageTier, themeTier)
  );
}

/** Text of the button that leads to the checkout; null when there is nothing left to buy. */
export function getCheckoutLabel(wedding: {
  status: WeddingStatus;
  packageTier: string;
}): string | null {
  if (wedding.status === "ARCHIVED") return null;
  const tier = toPackageTier(wedding.packageTier);
  if (tier === "COUTURE") return null;
  return tier === "FREE" ? "Xuất bản" : "Nâng cấp";
}
