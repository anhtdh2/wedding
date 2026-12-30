import { prisma } from "@happywed/database";
import { deleteMedia } from "./media-storage";
import { getMediaFileUrls, selectOrphans, UNLINKED_MEDIA_WHERE } from "./orphan-media";

/** Keeps one cleanup request well under a server's time limit; the admin can run it again. */
const MAX_DELETED_PER_RUN = 300;
const PARALLEL_DELETES = 10;

export interface OrphanSummary {
  count: number;
  totalBytes: number;
}

export interface CleanupResult {
  deletedCount: number;
  freedBytes: number;
  failedCount: number;
  remaining: OrphanSummary;
}

export async function findOrphanMedia() {
  const unlinked = await prisma.mediaAsset.findMany({
    where: UNLINKED_MEDIA_WHERE,
    orderBy: { createdAt: "asc" },
  });
  if (unlinked.length === 0) return [];

  // One pass over the invitations, instead of one search per file
  const used = await prisma.$queryRaw<Array<{ fileId: string }>>`
    SELECT DISTINCT found.match[1] AS "fileId"
    FROM "Wedding" w,
      regexp_matches(
        w."contentJson"::text || ' ' || coalesce(w."ogImage", ''),
        '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}',
        'g'
      ) AS found(match)`;
  return selectOrphans(unlinked, new Set(used.map((row) => row.fileId)));
}

export function summarizeOrphans(orphans: Array<{ sizeBytes: number }>): OrphanSummary {
  return {
    count: orphans.length,
    totalBytes: orphans.reduce((total, orphan) => total + orphan.sizeBytes, 0),
  };
}

/** Deletes orphan files, then their records. A file that cannot be deleted keeps its record. */
export async function cleanOrphanMedia(): Promise<CleanupResult> {
  const orphans = await findOrphanMedia();
  const batch = orphans.slice(0, MAX_DELETED_PER_RUN);
  const deletedIds = new Set<string>();

  for (let start = 0; start < batch.length; start += PARALLEL_DELETES) {
    await Promise.all(
      batch.slice(start, start + PARALLEL_DELETES).map(async (orphan) => {
        try {
          await Promise.all(getMediaFileUrls(orphan).map(deleteMedia));
          deletedIds.add(orphan.id);
        } catch (error) {
          console.error(`[ThiepHong Media] could not delete asset ${orphan.id}`, error);
        }
      }),
    );
  }
  await prisma.mediaAsset.deleteMany({
    where: { ...UNLINKED_MEDIA_WHERE, id: { in: [...deletedIds] } },
  });

  const deleted = orphans.filter((orphan) => deletedIds.has(orphan.id));
  return {
    deletedCount: deleted.length,
    freedBytes: summarizeOrphans(deleted).totalBytes,
    failedCount: batch.length - deleted.length,
    remaining: summarizeOrphans(orphans.filter((orphan) => !deletedIds.has(orphan.id))),
  };
}
