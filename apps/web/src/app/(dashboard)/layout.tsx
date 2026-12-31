import { WeddingBackdrop } from "@/components/festive/WeddingBackdrop";
import { Navbar } from "@/components/layout/Navbar";

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <WeddingBackdrop mood="calm" />
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
