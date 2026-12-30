import Link from "next/link";
import { Button } from "@happywed/ui";

export function buildAdminUrl(path: string, params: Record<string, string | undefined>): string {
  const entries = Object.entries(params).filter((entry): entry is [string, string] => !!entry[1]);
  const query = new URLSearchParams(entries).toString();
  return query ? `${path}?${query}` : path;
}

export function Pagination({
  page,
  pageCount,
  getHref,
}: {
  page: number;
  pageCount: number;
  getHref: (page: number) => string;
}) {
  if (pageCount <= 1 && page === 1) return null;
  return (
    <nav aria-label="Phân trang" className="mt-4 flex items-center justify-center gap-3 text-sm">
      {page > 1 && (
        <Button size="sm" variant="outline" asChild>
          <Link href={getHref(Math.min(page - 1, pageCount))}>Trang trước</Link>
        </Button>
      )}
      <span className="tabular-nums">
        Trang {page}/{pageCount}
      </span>
      {page < pageCount && (
        <Button size="sm" variant="outline" asChild>
          <Link href={getHref(page + 1)}>Trang sau</Link>
        </Button>
      )}
    </nav>
  );
}
