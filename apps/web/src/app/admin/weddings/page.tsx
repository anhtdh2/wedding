import type { Metadata } from "next";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { OrphanCleaner } from "@/components/admin/OrphanCleaner";
import { buildAdminUrl, Pagination } from "@/components/admin/Pagination";
import { SearchForm } from "@/components/admin/SearchForm";
import { WeddingList } from "@/components/admin/WeddingList";
import { findAdminWeddings, parsePageNumber } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-page";
import { findOrphanMedia, summarizeOrphans } from "@/lib/orphan-cleanup";

export const metadata: Metadata = { title: "Thiệp & Dọn tệp" };

export default async function AdminWeddingsPage(props: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdminPage();
  const params = await props.searchParams;
  const query = String(params.q ?? "").trim();
  const [weddings, orphans] = await Promise.all([
    findAdminWeddings({ query, page: parsePageNumber(params.page) }),
    findOrphanMedia(),
  ]);

  return (
    <>
      <AdminHeading title="Thiệp & Dọn tệp" description={`${weddings.total} thiệp phù hợp.`} />
      <SearchForm
        key={query}
        placeholder="Đường dẫn, tên cặp đôi hoặc email"
        defaultValue={query}
      />
      <WeddingList weddings={weddings.items} />
      <Pagination
        page={weddings.page}
        pageCount={weddings.pageCount}
        getHref={(target) => buildAdminUrl("/admin/weddings", { q: query, page: String(target) })}
      />
      <div className="mt-8 max-w-xl">
        <OrphanCleaner initial={summarizeOrphans(orphans)} />
      </div>
    </>
  );
}
