import { formatVnd } from "./format";
import type { OrderAction } from "./orders";
import { PACKAGE_NAMES, toPackageTier } from "./package-tiers";

export interface SubmittedOrder {
  orderCode: string;
  packageTier: string;
  amount: number;
  coupleName: string;
  /** The customer's address. */
  email: string;
}

export interface DecidedOrder extends SubmittedOrder {
  action: OrderAction;
  slug: string;
  adminNote: string | null;
}

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

const REQUEST_TIMEOUT_MS = 8000;

function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

function describePackage(order: SubmittedOrder): string {
  return `${PACKAGE_NAMES[toPackageTier(order.packageTier)]} (${formatVnd(order.amount)})`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Plain text: Telegram is told of no markup, so names cannot break the message. */
export function buildAdminOrderMessage(order: SubmittedOrder, appUrl: string): string {
  return [
    `Đơn mới chờ duyệt: ${order.orderCode}`,
    `Cặp đôi: ${order.coupleName}`,
    `Gói: ${describePackage(order)}`,
    `Khách: ${order.email}`,
    `Duyệt đơn: ${appUrl}/admin/orders?status=WAITING_VERIFY`,
  ].join("\n");
}

export function buildOrderStatusEmail(order: DecidedOrder, appUrl: string): EmailContent {
  const packageText = describePackage(order);
  const reason = `Lý do: ${order.adminNote || "HappyWed sẽ liên hệ với bạn để giải thích thêm."}`;
  const ordersUrl = `${appUrl}/dashboard/orders`;

  const content: Record<OrderAction, { subject: string; lines: string[]; link: string; linkLabel: string }> = {
    APPROVED: {
      subject: `Thiệp cưới ${order.coupleName} đã được xuất bản`,
      lines: [
        "Chúc mừng hai bạn!",
        `HappyWed đã nhận thanh toán đơn ${order.orderCode}, gói ${packageText}.`,
        "Thiệp đã được xuất bản, không còn watermark. Khách mời có thể xác nhận tham dự và gửi lời chúc ngay.",
      ],
      link: `${appUrl}/${order.slug}`,
      linkLabel: "Xem thiệp",
    },
    REJECTED: {
      subject: `Đơn ${order.orderCode} chưa được duyệt`,
      lines: [
        `HappyWed chưa thể duyệt đơn ${order.orderCode}, gói ${packageText}, của thiệp ${order.coupleName}.`,
        reason,
        "Nội dung thiệp của bạn vẫn được giữ nguyên. Bạn có thể tạo đơn mới bất cứ lúc nào.",
      ],
      link: ordersUrl,
      linkLabel: "Xem đơn hàng",
    },
    REVOKE: {
      subject: `Đơn ${order.orderCode} đã bị thu hồi`,
      lines: [
        `HappyWed đã thu hồi đơn ${order.orderCode}, gói ${packageText}, của thiệp ${order.coupleName}.`,
        reason,
        "Quyền lợi của gói này không còn hiệu lực. Nội dung thiệp của bạn vẫn được giữ nguyên.",
      ],
      link: ordersUrl,
      linkLabel: "Xem đơn hàng",
    },
  };

  const { subject, lines, link, linkLabel } = content[order.action];
  const paragraphs = lines.map((line) => `<p style="margin:0 0 16px">${escapeHtml(line)}</p>`);
  return {
    subject,
    text: [...lines, `${linkLabel}: ${link}`, "HappyWed"].join("\n\n"),
    html: `<div style="max-width:560px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1c1917">${paragraphs.join("")}<p style="margin:0 0 24px"><a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#1c1917;color:#ffffff;text-decoration:none">${linkLabel}</a></p><p style="margin:0;color:#78716c">HappyWed</p></div>`,
  };
}

/** No names or addresses: logs are kept longer and read more widely than the order itself. */
function logDryRun(channel: "telegram" | "email", details: object): void {
  console.info("[HappyWed Notification Dry-Run]", JSON.stringify({ channel, ...details }));
}

/** Never throws: a notification that fails must not undo or block the order. */
async function send(channel: "telegram" | "email", url: string, init: RequestInit): Promise<void> {
  try {
    const response = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...init,
    });
    if (!response.ok) {
      console.error(`[HappyWed Notification] ${channel} answered ${response.status}`);
    }
  } catch (error) {
    // Only the message: the Telegram URL holds the bot token
    console.error(
      `[HappyWed Notification] ${channel} failed:`,
      error instanceof Error ? error.message : "unknown error",
    );
  }
}

/** Tells the admin on Telegram that a couple has sent a receipt. */
export async function notifyAdminOrderSubmitted(order: SubmittedOrder): Promise<void> {
  const text = buildAdminOrderMessage(order, getAppUrl());
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!token || !chatId) {
    logDryRun("telegram", { event: "SUBMITTED", orderCode: order.orderCode });
    return;
  }
  await send("telegram", `https://api.telegram.org/bot${token}/sendMessage`, {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
}

/** Emails the couple what the admin decided about their order. */
export async function notifyCoupleOrderStatus(order: DecidedOrder): Promise<void> {
  const { subject, text, html } = buildOrderStatusEmail(order, getAppUrl());
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    logDryRun("email", { event: order.action, orderCode: order.orderCode });
    return;
  }
  await send("email", "https://api.resend.com/emails", {
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ from, to: [order.email], subject, text, html }),
  });
}
