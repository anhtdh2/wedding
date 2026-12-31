export interface Page<T> {
  shown: T[];
  page: number;
  pageCount: number;
}

/** One page of a long list. A page number past the end gives the last page. */
export function getPage<T>(items: T[], pageSize: number, wanted: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(Math.max(1, wanted), pageCount);
  return { shown: items.slice((page - 1) * pageSize, page * pageSize), page, pageCount };
}

/** Page numbers for a pager; `null` stands for the ones left out. At most seven places. */
export function getPageNumbers(page: number, pageCount: number): Array<number | null> {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, pageCount];
  if (page >= pageCount - 3) return [1, null, ...[4, 3, 2, 1, 0].map((back) => pageCount - back)];
  return [1, null, page - 1, page, page + 1, null, pageCount];
}

const PAGE_PARAM = "trang";

/** The page in an address somebody shared, 1 when there is none. */
export function parsePage(params: Record<string, string | string[] | undefined>): number {
  const value = Number([params[PAGE_PARAM]].flat()[0]);
  return Number.isInteger(value) && value > 0 ? value : 1;
}

/** Adds the page to a search such as "?color=red"; the first page goes without saying. */
export function withPage(search: string, page: number): string {
  return page > 1 ? `${search || "?"}${search && "&"}${PAGE_PARAM}=${page}` : search;
}
