"use client";

import * as React from "react";
import { ReceiptText } from "lucide-react";
import { Button } from "@happywed/ui";
import { Modal } from "@/components/shared/Modal";

/** Shows the receipt of an order to those allowed to see it. */
export function ProofButton({ orderId, orderCode }: { orderId: string; orderCode: string }) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setIsOpen(true)}>
        <ReceiptText className="h-3.5 w-3.5" /> Xem biên lai
      </Button>
      {isOpen && (
        <Modal title={`Biên lai đơn ${orderCode}`} onClose={() => setIsOpen(false)}>
          <img
            src={`/api/v1/orders/${orderId}/proof`}
            alt={`Ảnh biên lai chuyển khoản đơn ${orderCode}`}
            className="mx-auto min-h-40 rounded-xl bg-stone-100"
          />
        </Modal>
      )}
    </>
  );
}
