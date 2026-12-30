"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { WeddingStatus } from "@happywed/database";
import { Button, Card } from "@happywed/ui";
import { requestApi } from "@/lib/api-client";
import { BRAND_NAME } from "@/lib/brand";
import type { OrderRecord } from "@/lib/order-records";
import { getCheckoutLabel, PACKAGE_NAMES, toPackageTier, type PaidTier } from "@/lib/package-tiers";
import type { PriceQuote, PriceQuotes } from "@/lib/pricing";
import { OrderResult } from "./OrderResult";
import { PackagePicker } from "./PackagePicker";
import { TransferStep } from "./TransferStep";

export interface CheckoutWedding {
  id: string;
  slug: string;
  status: WeddingStatus;
  packageTier: string;
  coupleName: string;
  themeName: string;
  themeTier: string;
}

export interface PaymentDetails {
  qrImageUrl: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  transferNote: string;
}

interface CheckoutFlowProps {
  wedding: CheckoutWedding;
  quotes: PriceQuotes;
  /** Null while the admin has closed payments. */
  payment: PaymentDetails | null;
  initialOrder: OrderRecord | null;
}

const STATUS_POLL_MS = 15_000;

export function CheckoutFlow({ wedding, quotes: initialQuotes, payment, initialOrder }: CheckoutFlowProps) {
  const [order, setOrder] = React.useState(initialOrder);
  const [quotes, setQuotes] = React.useState(initialQuotes);

  const waitingOrderId = order?.status === "WAITING_VERIFY" ? order.id : null;
  React.useEffect(() => {
    if (!waitingOrderId) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      requestApi<OrderRecord>(`/api/v1/orders/${waitingOrderId}`, { cache: "no-store" })
        .then(setOrder)
        // The next round tries again
        .catch(() => undefined);
    }, STATUS_POLL_MS);
    return () => clearInterval(timer);
  }, [waitingOrderId]);

  async function choosePackage(packageTier: PaidTier) {
    const created = await requestApi<{ order: OrderRecord; quote: PriceQuote }>("/api/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weddingId: wedding.id, packageTier }),
    });
    setQuotes((prev) => ({ ...prev, [packageTier]: created.quote }));
    setOrder(created.order);
  }

  let step: React.ReactNode;
  if (order && order.status !== "PENDING") {
    step = <OrderResult order={order} onRetry={() => setOrder(null)} />;
  } else if (getCheckoutLabel(wedding) === null) {
    step = (
      <Card className="p-8 text-center text-stone-600">
        {wedding.status === "ARCHIVED"
          ? `Thiệp đang bị khóa nên chưa thể thanh toán. Vui lòng liên hệ ${BRAND_NAME}.`
          : `Thiệp đã có gói ${PACKAGE_NAMES[toPackageTier(wedding.packageTier)]}, gói cao nhất. Bạn không cần thanh toán thêm.`}
      </Card>
    );
  } else if (!payment) {
    step = (
      <Card className="p-8 text-center text-stone-600">
        Cổng thanh toán đang tạm đóng. Vui lòng quay lại sau, bản nháp của bạn vẫn được giữ nguyên.
      </Card>
    );
  } else if (order) {
    const tier = toPackageTier(order.packageTier);
    step = (
      <TransferStep
        key={order.id}
        order={order}
        quote={tier === "FREE" ? null : quotes[tier]}
        payment={payment}
        weddingId={wedding.id}
        onBack={() => setOrder(null)}
        onSubmitted={setOrder}
      />
    );
  } else {
    step = <PackagePicker wedding={wedding} quotes={quotes} onChoose={choosePackage} />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <Button variant="ghost" size="sm" className="-ml-3" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" /> Thiệp của tôi
        </Link>
      </Button>
      <h1 className="mt-2 text-3xl font-light break-words sm:text-4xl [font-family:var(--font-display-serif)]">
        Xuất bản thiệp {wedding.coupleName}
      </h1>
      <p className="mt-1 mb-6 text-sm text-stone-600">Mẫu đang dùng: {wedding.themeName}</p>
      {step}
    </div>
  );
}
