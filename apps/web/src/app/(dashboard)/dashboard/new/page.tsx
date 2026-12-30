import type { Metadata } from "next";
import { NewWeddingWizard } from "@/components/dashboard/NewWeddingWizard";

export const metadata: Metadata = { title: "Tạo thiệp mới" };

export default function NewWeddingPage() {
  return <NewWeddingWizard />;
}
