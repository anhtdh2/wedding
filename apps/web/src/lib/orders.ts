import type { OrderStatus } from "@happywed/database";

export type OrderAction = "APPROVED" | "REJECTED" | "REVOKE";

/** Orders the couple can still pay for or that wait for an answer. */
export const OPEN_ORDER_STATUSES = ["PENDING", "WAITING_VERIFY"] as const satisfies OrderStatus[];

export const ORDER_STATUSES = [
  "PENDING",
  "WAITING_VERIFY",
  "APPROVED",
  "REJECTED",
] as const satisfies OrderStatus[];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Chờ chuyển khoản",
  WAITING_VERIFY: "Đang chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Bị từ chối",
};

export const ORDER_TRANSITIONS: Record<OrderAction, { from: OrderStatus[]; to: OrderStatus }> = {
  APPROVED: { from: [...OPEN_ORDER_STATUSES], to: "APPROVED" },
  REJECTED: { from: [...OPEN_ORDER_STATUSES], to: "REJECTED" },
  REVOKE: { from: ["APPROVED"], to: "REJECTED" },
};

export function canApplyOrderAction(action: OrderAction, status: OrderStatus): boolean {
  return ORDER_TRANSITIONS[action].from.includes(status);
}

export function isOpenOrder(status: OrderStatus): boolean {
  return status === "PENDING" || status === "WAITING_VERIFY";
}

export const ORDER_CODE_PLACEHOLDER = "{ORDER_CODE}";
export const DEFAULT_TRANSFER_NOTE = `HW ${ORDER_CODE_PLACEHOLDER}`;

/**
 * What the couple types as the transfer message. Order codes already start with "HW", so the "HW "
 * of the default template is not repeated: "HW {ORDER_CODE}" gives "HW849201".
 */
export function formatTransferNote(template: string, orderCode: string): string {
  const source = template.includes(ORDER_CODE_PLACEHOLDER) ? template : DEFAULT_TRANSFER_NOTE;
  const withoutPrefix = orderCode.startsWith("HW")
    ? source.replace(/\bHW\s*(?=\{ORDER_CODE\})/gi, "")
    : source;
  return withoutPrefix.replaceAll(ORDER_CODE_PLACEHOLDER, orderCode).trim();
}

/** "HW" and six random digits. */
export function createOrderCode(): string {
  const [random = 0] = crypto.getRandomValues(new Uint32Array(1));
  return `HW${100_000 + (random % 900_000)}`;
}
