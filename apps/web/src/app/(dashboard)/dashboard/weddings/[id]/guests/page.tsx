import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@happywed/database";
import { GuestManager } from "@/components/guests/GuestManager";
import { requireSession } from "@/lib/auth";
import { GUEST_SELECT, toGuestRecord } from "@/lib/guests";
import { toWishRecord, WISH_SELECT } from "@/lib/wishes";

export const metadata: Metadata = { title: "Khách mời và lời chúc" };

export default async function GuestManagerPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const session = await requireSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/dashboard/weddings/${id}/guests`)}`);
  }

  const wedding = await prisma.wedding.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      userId: true,
      status: true,
      viewCount: true,
      groomName: true,
      brideName: true,
      moderateWishes: true,
    },
  });
  // Same answer for "missing" and "not yours", so ids of other couples cannot be probed
  if (!wedding || (wedding.userId !== session.user.id && session.user.role !== "ADMIN")) {
    notFound();
  }

  const newestFirst = { where: { weddingId: id }, orderBy: { createdAt: "desc" } } as const;
  const [guests, wishes] = await Promise.all([
    prisma.guest.findMany({ ...newestFirst, select: GUEST_SELECT }),
    prisma.wish.findMany({ ...newestFirst, select: WISH_SELECT }),
  ]);

  return (
    <GuestManager
      key={wedding.id}
      wedding={{
        id: wedding.id,
        slug: wedding.slug,
        status: wedding.status,
        viewCount: wedding.viewCount,
        coupleName: `${wedding.groomName} & ${wedding.brideName}`,
      }}
      initialGuests={guests.map(toGuestRecord)}
      initialWishes={wishes.map(toWishRecord)}
      initialModerateWishes={wedding.moderateWishes}
    />
  );
}
