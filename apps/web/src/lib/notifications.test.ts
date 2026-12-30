import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import {
  buildAdminOrderMessage,
  buildOrderStatusEmail,
  notifyAdminOrderSubmitted,
  notifyCoupleOrderStatus,
  type DecidedOrder,
} from "./notifications";

const APP_URL = "https://happywed.vn";
const ENV_NAMES = [
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_ADMIN_CHAT_ID",
  "RESEND_API_KEY",
  "EMAIL_FROM",
] as const;

const ORDER: DecidedOrder = {
  action: "APPROVED",
  orderCode: "HW849201",
  packageTier: "COUTURE",
  amount: 1_990_000,
  coupleName: "Đức Huy & Ánh Nguyệt",
  email: "couple@example.com",
  slug: "duc-huy-anh-nguyet",
  adminNote: null,
};

/** Sets the notification keys for one test and records what would be sent. */
function mockSending(
  t: TestContext,
  env: Partial<Record<(typeof ENV_NAMES)[number], string>>,
  respond: () => Promise<Response> = async () => new Response("{}"),
) {
  const previous = ENV_NAMES.map((name) => [name, process.env[name]] as const);
  for (const name of ENV_NAMES) delete process.env[name];
  Object.assign(process.env, env);
  t.after(() => {
    for (const [name, value] of previous) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  return {
    fetch: t.mock.method(globalThis, "fetch", respond),
    info: t.mock.method(console, "info", () => undefined),
    error: t.mock.method(console, "error", () => undefined),
  };
}

test("the Telegram message has what the admin needs to find the transfer", () => {
  const message = buildAdminOrderMessage(ORDER, APP_URL);
  for (const part of ["HW849201", "Đức Huy & Ánh Nguyệt", "Couture (1.990.000đ)"]) {
    assert.ok(message.includes(part), part);
  }
  assert.ok(message.includes(`${APP_URL}/admin/orders?status=WAITING_VERIFY`));
});

test("the approval email links to the live invitation", () => {
  const email = buildOrderStatusEmail(ORDER, APP_URL);
  assert.equal(email.subject, "Thiệp cưới Đức Huy & Ánh Nguyệt đã được xuất bản");
  assert.ok(email.text.includes(`${APP_URL}/duc-huy-anh-nguyet`));
  assert.ok(email.html.includes(`href="${APP_URL}/duc-huy-anh-nguyet"`));
});

test("rejection and revocation emails give the reason", () => {
  for (const action of ["REJECTED", "REVOKE"] as const) {
    const email = buildOrderStatusEmail(
      { ...ORDER, action, adminNote: "Chưa nhận được tiền" },
      APP_URL,
    );
    assert.ok(email.text.includes("Lý do: Chưa nhận được tiền"));
    assert.ok(email.text.includes(`${APP_URL}/dashboard/orders`));
  }
});

test("names cannot inject HTML into the email", () => {
  const { html } = buildOrderStatusEmail(
    { ...ORDER, action: "REJECTED", coupleName: '<img src=x onerror="alert(1)">', adminNote: "<b>" },
    APP_URL,
  );
  assert.equal(html.includes("<img"), false);
  assert.equal(html.includes("<b>"), false);
  assert.ok(html.includes("&lt;img"));
});

test("without keys nothing is sent and a dry run is logged without personal data", async (t) => {
  const { fetch, info } = mockSending(t, {});
  await notifyAdminOrderSubmitted(ORDER);
  await notifyCoupleOrderStatus(ORDER);

  assert.equal(fetch.mock.callCount(), 0);
  assert.equal(info.mock.callCount(), 2);
  for (const call of info.mock.calls) {
    const line = (call.arguments as unknown[]).join(" ");
    assert.ok(line.startsWith("[HappyWed Notification Dry-Run]"));
    assert.ok(line.includes("HW849201"));
    assert.equal(line.includes(ORDER.email), false);
  }
});

test("with keys the messages go to Telegram and Resend", async (t) => {
  const { fetch } = mockSending(t, {
    TELEGRAM_BOT_TOKEN: "test-token",
    TELEGRAM_ADMIN_CHAT_ID: "42",
    RESEND_API_KEY: "test-key",
    EMAIL_FROM: "HappyWed <no-reply@happywed.vn>",
  });
  await notifyAdminOrderSubmitted(ORDER);
  await notifyCoupleOrderStatus(ORDER);

  const [telegram, resend] = fetch.mock.calls.map(
    (call) => call.arguments as unknown as [string, RequestInit],
  );
  assert.equal(telegram![0], "https://api.telegram.org/bottest-token/sendMessage");
  assert.equal(JSON.parse(String(telegram![1].body)).chat_id, "42");
  assert.equal(resend![0], "https://api.resend.com/emails");
  assert.deepEqual(JSON.parse(String(resend![1].body)).to, [ORDER.email]);
});

test("a failing service neither throws nor logs the bot token", async (t) => {
  const { error } = mockSending(
    t,
    { TELEGRAM_BOT_TOKEN: "test-token", TELEGRAM_ADMIN_CHAT_ID: "42" },
    async () => {
      throw new TypeError("fetch failed");
    },
  );
  await assert.doesNotReject(notifyAdminOrderSubmitted(ORDER));
  assert.equal(error.mock.callCount(), 1);
  assert.equal(JSON.stringify(error.mock.calls[0]!.arguments).includes("test-token"), false);
});
