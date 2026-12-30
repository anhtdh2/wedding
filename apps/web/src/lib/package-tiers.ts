export type PackageTier = "FREE" | "SIGNATURE" | "COUTURE";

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

/** Most album photos an invitation may hold; an unknown tier gets the smallest quota. */
export function getImageQuota(packageTier: string): number {
  return IMAGE_QUOTAS[packageTier as PackageTier] ?? IMAGE_QUOTAS.FREE;
}

export function getThemeTierLabel(tier: string): string {
  return THEME_TIER_LABELS[tier] ?? tier;
}
