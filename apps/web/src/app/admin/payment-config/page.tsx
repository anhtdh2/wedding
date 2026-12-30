import type { Metadata } from "next";
import { prisma } from "@happywed/database";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { PaymentConfigForm } from "@/components/admin/PaymentConfigForm";
import { requireAdminPage } from "@/lib/admin-page";
import { DEFAULT_TRANSFER_NOTE } from "@/lib/orders";

export const metadata: Metadata = { title: "Cấu hình QR" };

export default async function PaymentConfigPage() {
  await requireAdminPage();
  const config = await prisma.paymentConfig.findUnique({ where: { id: "default" } });

  return (
    <>
      <AdminHeading
        title="Cấu hình QR nhận tiền"
        description="Khách thấy đúng những thông tin này ở bước thanh toán."
      />
      <PaymentConfigForm
        initial={{
          qrImageUrl: config?.qrImageUrl ?? "",
          bankName: config?.bankName ?? "",
          accountNumber: config?.accountNumber ?? "",
          accountName: config?.accountName ?? "",
          transferNote: config?.transferNote ?? DEFAULT_TRANSFER_NOTE,
          isActive: config?.isActive ?? true,
        }}
      />
    </>
  );
}
