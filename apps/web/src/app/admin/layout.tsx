import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { WeddingBackdrop } from "@/components/festive/WeddingBackdrop";
import { Navbar } from "@/components/layout/Navbar";
import { requireAdminPage } from "@/lib/admin-page";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: `%s | Quản trị ${BRAND_NAME}` },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdminPage();

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <WeddingBackdrop mood="calm" />
      <Navbar />
      <AdminNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-6 sm:py-12">{children}</main>
    </div>
  );
}
