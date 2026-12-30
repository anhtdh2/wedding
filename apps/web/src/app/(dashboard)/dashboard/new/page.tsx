import type { Metadata } from "next";
import { NewWeddingWizard } from "@/components/dashboard/NewWeddingWizard";

export const metadata: Metadata = { title: "Tạo thiệp mới" };

export default async function NewWeddingPage(props: {
  searchParams: Promise<{ theme?: string | string[] }>;
}) {
  const { theme } = await props.searchParams;
  return <NewWeddingWizard preferredThemeCode={typeof theme === "string" ? theme : undefined} />;
}
