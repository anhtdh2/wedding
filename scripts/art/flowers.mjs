/**
 * Saves the paintings of flowers.html as WebP, using the Chrome installed on this machine.
 *
 *   node --experimental-websocket scripts/art/flowers.mjs [name...]
 */
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const sharp = createRequire(path.join(ROOT, "apps/web/package.json"))("sharp");
const PORT = 9777;
const WIDTHS = {
  "lotus-pond": 900,
  "gold-lotus": 860,
  "gold-peony": 720,
  "gold-branch": 760,
  "lotus-single": 560,
  "peony-crimson": 760,
  "peony-blush": 760,
  "peony-ivory": 760,
  orchid: 760,
  "hydrangea-blue": 720,
  "hydrangea-pink": 720,
  daisy: 720,
  pampas: 720,
  lavender: 720,
  "branch-peach": 760,
  "branch-apricot": 760,
  "branch-white": 760,
  eucalyptus: 720,
};

const profile = await mkdtemp(path.join(tmpdir(), "hw-art-"));
const chrome = spawn(
  "google-chrome",
  ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank"],
  { stdio: "ignore" },
);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

try {
  let tab;
  for (let attempt = 0; attempt < 60 && !tab; attempt++) {
    tab = await fetch(`http://127.0.0.1:${PORT}/json/new?file://${HERE}/flowers.html`, { method: "PUT" })
      .then((response) => response.json())
      .catch(() => pause(150));
  }
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  let nextId = 0;
  const evaluate = (expression) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      const onMessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.id !== id) return;
        socket.removeEventListener("message", onMessage);
        const failure = message.result?.exceptionDetails;
        if (failure) reject(new Error(failure.exception?.description ?? failure.text));
        else resolve(message.result.result.value);
      };
      socket.addEventListener("message", onMessage);
      socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, returnByValue: true } }));
    });
  while (!(await evaluate("document.readyState === 'complete' && typeof paint === 'function'"))) await pause(100);

  const wanted = process.argv.slice(2);
  for (const name of wanted.length > 0 ? wanted : Object.keys(WIDTHS)) {
    const image = await evaluate(`paint(${JSON.stringify(name)})`);
    await sharp(Buffer.from(image.split(",")[1], "base64"))
      .resize(WIDTHS[name])
      .webp({ quality: 84, alphaQuality: 88, effort: 6 })
      .toFile(path.join(ROOT, "apps/web/public/art", `${name}.webp`));
  }
} finally {
  chrome.kill();
  await pause(300);
  await rm(profile, { recursive: true, force: true });
}
