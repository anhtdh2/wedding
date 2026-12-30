import type { Metadata } from "next";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { ThemeManager } from "@/components/admin/ThemeManager";
import { findAdminThemes } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-page";

export const metadata: Metadata = { title: "Kho Theme" };

export default async function AdminThemesPage() {
  await requireAdminPage();
  return (
    <>
      <AdminHeading
        title="Kho Theme"
        description="Mẫu đã tắt không còn trong kho, thiệp đang dùng mẫu đó vẫn hoạt động."
      />
      <ThemeManager initialThemes={await findAdminThemes()} />
    </>
  );
}
