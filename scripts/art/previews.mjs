/**
 * Photographs every theme for the catalog and for shared links, from the sample invitations of a
 * running web app. Uses the Chrome installed on this machine.
 *
 *   node --experimental-websocket scripts/art/previews.mjs http://localhost:3100 [--missing] [theme code...]
 *
 * Without codes it does every theme; with --missing only those that lack a picture, so an interrupted
 * run can be picked up again. A production build (next start) is several times faster than next dev.
 *
 * {code}-phone.webp is the first screen of the sample invitation. {code}.webp is the picture of a
 * shared link; couples without a picture of their own use it too, so it carries no names.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "apps/web/public/themes");
const sharp = createRequire(path.join(ROOT, "apps/web/package.json"))("sharp");
const PORT = 9778;
const PARALLEL = 5;
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };
const SHARE = { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false };

/** Bytes. A catalog page shows 24 of these at once. */
const MAX_SIZE = 55_000;
const ATTEMPTS = 3;

const [baseUrl, ...options] = process.argv.slice(2);
if (!baseUrl?.startsWith("http")) {
  console.error("Usage: previews.mjs <url of the running web app> [--missing] [theme code...]");
  process.exit(1);
}

/** Every code in the preset files; they are TypeScript, which this script does not run. */
async function readThemeCodes() {
  const folder = path.join(ROOT, "packages/themes/src/presets");
  const sources = await Promise.all((await readdir(folder)).map((file) => readFile(path.join(folder, file), "utf8")));
  return sources.flatMap((source) => [...source.matchAll(/^ {2}"([a-z0-9-]+-\d{2})": \{/gm)].map((match) => match[1]));
}

const themeCodes = await readThemeCodes();
const wanted = options.filter((option) => option !== "--missing");
const unknown = wanted.filter((code) => !themeCodes.includes(code));
if (unknown.length > 0) {
  console.error(`No such theme: ${unknown.join(", ")}`);
  process.exit(1);
}
const hasPictures = (code) => [`${code}.webp`, `${code}-phone.webp`].every((file) => existsSync(path.join(OUT, file)));
const codes = (wanted.length > 0 ? wanted : themeCodes).filter((code) => !options.includes("--missing") || !hasPictures(code));

/** The closed cover is one button as large as the screen. */
const COVER = "[...document.querySelectorAll('button')].find((button) => button.offsetHeight > 600)";

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(check, message) {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (await check().catch(() => false)) return;
    await pause(200);
  }
  throw new Error(message);
}

async function openTab() {
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  let nextId = 0;
  const replies = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    replies.get(message.id)?.(message);
    replies.delete(message.id);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      replies.set(id, (message) => (message.error ? reject(new Error(message.error.message)) : resolve(message.result)));
      socket.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const shoot = async () => Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64");
  await send("Page.enable");
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  return { send, evaluate, shoot, close: () => fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`) };
}

/** Runs in the page: covers it with the share picture, wearing the theme's own fonts and materials. */
function showShareImage() {
  const root = [...document.querySelectorAll("[style]")].find((node) => node.style.getPropertyValue("--hw-bg"));
  const hero = document.querySelector("main section") ?? root;
  const title = document.querySelector("h1");
  const isPhoto = (image) => image.src.includes("/demo/");
  // Layouts made of letters show their first photo further down
  const cover = [...hero.querySelectorAll("img")].find(isPhoto) ?? [...document.images].find(isPhoto);
  const archway = hero.querySelector('svg[viewBox="0 0 300 400"]')?.parentElement.parentElement;
  const envelope = hero.querySelector('[class*="aspect-[320/212]"]');
  const mirror = document.querySelector('img[src*="frame.webp"]')?.closest('[class*="aspect-3/4"]');
  const couple = hero.querySelector('img[src*="couple-"]')?.parentElement;
  const material = ["hw-silk", "hw-lacquer", "hw-lights"].find((name) => root.querySelector(`.${name}`)) ?? "hw-paper";

  const board = document.createElement("div");
  board.className = "hw-share";
  board.style.cssText = "position:fixed;inset:0;z-index:9999;overflow:hidden;background-color:var(--hw-bg);color:var(--hw-text)";
  board.innerHTML = `
    <div class="${material}" style="position:absolute;inset:0"></div>
    <div class="art" style="position:absolute;inset:0 0 0 45%"></div>
    <div style="position:absolute;left:84px;top:50%;translate:0 -50%">
      <p class="hw-display ${title.className.includes("hw-metal") ? "hw-metal" : ""}" style="font-size:92px;line-height:1.3;font-weight:${getComputedStyle(title).fontWeight}">Thiệp cưới</p>
      <p style="margin-top:14px;font-size:27px;color:var(--hw-muted)">Trân trọng kính mời</p>
    </div>`;
  const art = board.querySelector(".art");

  // Keeps the style of the original, which may carry its colors
  const place = (node, style) => {
    const copy = node.cloneNode(true);
    copy.style.cssText += `;margin:0;position:absolute;translate:none;${style}`;
    art.append(copy);
    return copy;
  };
  if (envelope) {
    const copy = place(envelope, "width:480px;left:90px;top:264px");
    const initials = [...copy.querySelectorAll("span")].find((node) => node.className === "text-xl leading-none");
    if (initials) initials.textContent = "&";
  } else if (archway) {
    place(archway, "width:392px;left:128px;top:74px;opacity:1;transform:none");
  } else if (mirror) {
    place(mirror, "width:420px;left:110px;top:34px");
  } else if (couple) {
    const copy = place(couple, "width:100%;height:600px;left:0;bottom:0;top:auto");
    // Flowers at the couple's feet would otherwise reach the words on the left
    copy.querySelectorAll('img[src*="lotus-pond"]').forEach((pond, index) => {
      pond.style.cssText = `width:54%;bottom:-13%;${index === 0 ? "left:0" : "right:-12%"}`;
    });
  } else if (cover) {
    const fade = "linear-gradient(90deg,transparent,#000 42%)";
    art.innerHTML = `<img src="${cover.src}" style="width:100%;height:100%;object-fit:cover;object-position:50% 24%;filter:${getComputedStyle(cover).filter};mask-image:${fade}">`;
  }
  root.append(board);
}

async function photograph(tab, code) {
  await tab.send("Emulation.setDeviceMetricsOverride", PHONE);
  await tab.send("Page.navigate", { url: `${baseUrl}/demo-${code.replace(/-01$/, "")}` });
  // Some themes open without a cover. On the others a tap before the page is ready does nothing, so keep
  // tapping until the cover starts to leave.
  await until(async () => {
    await tab.evaluate(`${COVER}?.click()`);
    await pause(600);
    return tab.evaluate('!!document.querySelector("main h1")');
  }, `${code}: the cover did not open`);
  await until(
    () =>
      tab.evaluate(`(() => {
        let opacity = 1;
        for (let node = document.querySelector("main h1"); node; node = node.parentElement) opacity *= getComputedStyle(node).opacity;
        return !!document.querySelector("main h1") && opacity > 0.98 && !document.querySelector(".z-40.fixed");
      })()`),
    `${code}: the invitation did not open`,
  );
  // Photos come up slowly in some themes. The music button and dev tools are not part of the card.
  await pause(3200);
  await tab.evaluate(`document.head.insertAdjacentHTML("beforeend",
    "<style>nextjs-portal,button[aria-label*='nhạc nền']{display:none!important}</style>")`);
  await save(sharp(await tab.shoot()).resize(488), `${code}-phone.webp`);

  await tab.send("Emulation.setDeviceMetricsOverride", SHARE);
  await tab.evaluate(`(${showShareImage})()`);
  await pause(900);
  await save(sharp(await tab.shoot()), `${code}.webp`);
}

/** As good as fits in MAX_SIZE. */
async function save(picture, file) {
  let output;
  for (let quality = 82; quality >= 46; quality -= 6) {
    output = await picture.clone().webp({ quality }).toBuffer();
    if (output.length <= MAX_SIZE) break;
  }
  await writeFile(path.join(OUT, file), output);
}

async function photographWithRetries(code) {
  for (let attempt = 1; ; attempt++) {
    const tab = await openTab();
    try {
      return await photograph(tab, code);
    } catch (error) {
      if (attempt === ATTEMPTS) throw error;
    } finally {
      await tab.close().catch(() => {});
    }
  }
}

const profile = await mkdtemp(path.join(tmpdir(), "hw-previews-"));
const chrome = spawn(
  "google-chrome",
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--hide-scrollbars",
    "--mute-audio",
    "--disable-renderer-backgrounding",
    "--disable-background-timer-throttling",
    "--disable-backgrounding-occluded-windows",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const failed = [];
try {
  await until(async () => (await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok, "Chrome did not start");
  const queue = [...codes];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let code = queue.shift(); code; code = queue.shift()) {
        await photographWithRetries(code).catch((error) => failed.push(error.message));
      }
    }),
  );
} finally {
  chrome.kill();
  await pause(300);
  await rm(profile, { recursive: true, force: true });
}

console.log(`${codes.length - failed.length} of ${codes.length} themes photographed.`);
if (failed.length > 0) {
  console.error(failed.join("\n"));
  process.exitCode = 1;
}
