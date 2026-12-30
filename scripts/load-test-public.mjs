/**
 * How the public pages hold when hundreds of guests open one invitation at the same moment.
 *
 *   pnpm build && pnpm --filter @happywed/web start          (in one terminal)
 *   node scripts/load-test-public.mjs --create-sample        (in another)
 *
 *   --slug <slug>        use this published invitation (default: the newest one in the database);
 *                        every request counts as a visit to it
 *   --create-sample      make a temporary invitation with one guest per request, deleted at the end
 *   --concurrency <n>    guests arriving together (default 500)
 *   --url <address>      server to test (default http://localhost:3000)
 *   --allow-remote       needed for any server other than this machine
 *
 * Database and Redis figures come from DATABASE_URL and REDIS_URL in .env, which must be the ones
 * the server uses. Takes about a minute. Ends with exit code 1 when any answer is not 200.
 */
import { existsSync, readFileSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REQUEST_TIMEOUT_MS = 60_000;
const ACTIVITY_SAMPLE_MS = 50;
/** An idle PostgreSQL connection publishes its counters up to 10 seconds late. */
const STATS_SETTLE_MS = 10_500;
/** What the server does after answering, such as counting the visit, is part of the load. */
const AFTER_WORK_MS = 1500;

const { values: options } = parseArgs({
  options: {
    slug: { type: "string" },
    "create-sample": { type: "boolean", default: false },
    concurrency: { type: "string", default: "500" },
    url: { type: "string", default: "http://localhost:3000" },
    "allow-remote": { type: "boolean", default: false },
  },
});

const target = new URL(options.url);
const concurrency = Number(options.concurrency);

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 5000) {
  fail("--concurrency phải là số nguyên từ 1 đến 5000.");
}
if (!["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) && !options["allow-remote"]) {
  fail(`${target.hostname} không phải máy này. Thêm --allow-remote nếu đó đúng là máy chủ của bạn.`);
}

function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    const file = path.join(REPO_ROOT, name);
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (match) process.env[match[1]] ??= match[2].replace(/^(["'])(.*)\1$/, "$2");
    }
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getGuestAddress(index) {
  return `10.0.${index >> 8}.${index & 255}`;
}

/** One guest: a connection of their own and an address of their own. */
function openPage(pathname, index) {
  const client = target.protocol === "https:" ? https : http;
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const finish = (status, bytes = 0) =>
      resolve({ status, bytes, ms: performance.now() - startedAt });
    const request = client.get(
      new URL(pathname, target),
      {
        agent: false,
        timeout: REQUEST_TIMEOUT_MS,
        headers: { "X-Forwarded-For": getGuestAddress(index) },
      },
      (response) => {
        let bytes = 0;
        response.on("data", (chunk) => (bytes += chunk.length));
        response.on("end", () => finish(response.statusCode, bytes));
        response.on("error", () => finish("lỗi mạng"));
      },
    );
    request.on("timeout", () => request.destroy(new Error("timeout")));
    request.on("error", () => finish("lỗi mạng"));
  });
}

function percentile(sorted, share) {
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * share) - 1)];
}

async function readCounters(prisma, redis) {
  const [row] = await prisma.$queryRaw`
    SELECT (xact_commit + xact_rollback)::int AS transactions
    FROM pg_stat_database WHERE datname = current_database()`;
  const stats = await redis.info("stats");
  const read = (name) => Number(new RegExp(`${name}:(\\d+)`).exec(stats)?.[1] ?? 0);
  return {
    transactions: row.transactions,
    hits: read("keyspace_hits"),
    misses: read("keyspace_misses"),
  };
}

/** Counts connections at work while `task` runs. */
async function watchConnections(prisma, task) {
  let busiest = 0;
  let sampleCount = 0;
  let isRunning = true;
  const watching = (async () => {
    while (isRunning) {
      const [row] = await prisma.$queryRaw`
        SELECT count(*)::int AS active FROM pg_stat_activity
        WHERE datname = current_database() AND state = 'active' AND pid <> pg_backend_pid()`;
      busiest = Math.max(busiest, row.active);
      sampleCount += 1;
      await sleep(ACTIVITY_SAMPLE_MS);
    }
  })();
  const result = await task();
  isRunning = false;
  await watching;
  return { result, busiest, sampleCount };
}

async function runScenario({ name, getPath, isCold }, slug, { prisma, redis }) {
  if (isCold) await redis.del(`wedding:public:${slug}`);
  const before = await readCounters(prisma, redis);
  const startedAt = performance.now();
  const { result, busiest, sampleCount } = await watchConnections(prisma, async () => {
    const answers = await Promise.all(
      Array.from({ length: concurrency }, (_, index) => openPage(getPath(index), index)),
    );
    const tookMs = performance.now() - startedAt;
    await sleep(AFTER_WORK_MS);
    return { answers, tookMs };
  });
  await sleep(STATS_SETTLE_MS);
  const after = await readCounters(prisma, redis);

  const { answers, tookMs } = result;
  const times = answers.map((answer) => answer.ms).sort((a, b) => a - b);
  const okCount = answers.filter((answer) => answer.status === 200).length;
  const round = (value) => `${Math.round(value)} ms`;
  const statusCounts = new Map();
  for (const { status } of answers) statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1);
  const statuses = [...statusCounts].map(([status, count]) => `${status}: ${count}`).join(", ");

  console.log(`\n${name}`);
  console.log(`  Request             ${answers.length} cùng lúc, xong sau ${round(tookMs)}`);
  console.log(`  Thành công (200)    ${okCount}/${answers.length} (${((okCount / answers.length) * 100).toFixed(1)}%)   [${statuses}]`);
  console.log(`  Lỗi 5xx             ${answers.filter((answer) => answer.status >= 500).length}`);
  console.log(`  Độ trễ              p50 ${round(percentile(times, 0.5))} | p95 ${round(percentile(times, 0.95))} | p99 ${round(percentile(times, 0.99))} | lâu nhất ${round(times.at(-1))}`);
  console.log(`  Redis               ${after.hits - before.hits} lần có sẵn, ${after.misses - before.misses} lần chưa có`);
  console.log(`  PostgreSQL          khoảng ${Math.max(0, after.transactions - before.transactions - sampleCount)} giao dịch, nhiều nhất ${busiest} kết nối bận cùng lúc`);
  return okCount === answers.length;
}

/** A published invitation with a guest for every request. */
async function createSample(prisma) {
  const suffix = Date.now().toString(36);
  const theme = await prisma.theme.findFirstOrThrow({ where: { isActive: true } });
  const user = await prisma.user.create({ data: { email: `load-test-${suffix}@happywed.test` } });
  const dateIso = "2027-11-21T18:00:00+07:00";
  const wedding = await prisma.wedding.create({
    data: {
      userId: user.id,
      themeId: theme.id,
      slug: `load-test-${suffix}`,
      status: "PUBLISHED",
      packageTier: "SIGNATURE",
      groomName: "Tuấn Kiệt",
      brideName: "Minh Anh",
      contentJson: {
        heroData: {
          groomName: "Tuấn Kiệt",
          brideName: "Minh Anh",
          weddingDateLabel: "21 . 11 . 2027",
          weddingDateIso: dateIso,
        },
        events: [
          {
            id: "e1",
            side: "GROOM",
            title: "Lễ Thành Hôn",
            dateIso,
            timeLabel: "18:00",
            venueName: "Nhà hàng",
            address: "Hà Nội",
          },
        ],
      },
      guests: {
        createMany: {
          data: Array.from({ length: concurrency }, (_, index) => ({
            code: `khach-${index}`,
            name: `Khách ${index}`,
          })),
        },
      },
    },
  });
  // Guests and wishes go with the invitation, and the invitation with its owner
  const remove = async () => {
    await prisma.wedding.delete({ where: { id: wedding.id } });
    await prisma.user.delete({ where: { id: user.id } });
  };
  return { id: wedding.id, slug: wedding.slug, remove };
}

async function main() {
  loadEnv();
  if (!process.env.DATABASE_URL || !process.env.REDIS_URL) {
    fail("Cần DATABASE_URL và REDIS_URL trong .env, giống máy chủ đang được thử.");
  }
  // The packages belong to the workspace's apps, not to the root
  const { PrismaClient } = createRequire(path.join(REPO_ROOT, "packages/database/package.json"))(
    "@prisma/client",
  );
  const Redis = createRequire(path.join(REPO_ROOT, "apps/web/package.json"))("ioredis");

  const health = await fetch(new URL("/api/v1/health", target)).catch(() => null);
  if (!health?.ok) fail(`${target.origin} chưa sẵn sàng. Hãy chạy bản production trước.`);
  const { data } = await health.json();
  if (data.redis !== "ok") fail("Máy chủ chưa kết nối được Redis, kết quả sẽ không có ý nghĩa.");

  const prisma = new PrismaClient();
  const redis = new Redis(process.env.REDIS_URL);
  let sample = null;
  try {
    if (options["create-sample"]) sample = await createSample(prisma);
    const slug =
      sample?.slug ??
      options.slug ??
      (
        await prisma.wedding.findFirst({
          where: { status: "PUBLISHED" },
          orderBy: { createdAt: "desc" },
          select: { slug: true },
        })
      )?.slug;
    if (!slug) throw new Error("Chưa có thiệp nào đã xuất bản. Thêm --create-sample để tạo thiệp tạm.");

    console.log(`Máy chủ ${target.origin}, thiệp /${slug}, ${concurrency} khách cùng lúc`);
    const scenarios = [
      { name: "1. GET /{slug}, Redis chưa có thiệp này", getPath: () => `/${slug}`, isCold: true },
      { name: "2. GET /{slug}, Redis đã có", getPath: () => `/${slug}` },
      {
        name: "3. GET /api/v1/public/weddings/{slug}, Redis đã có",
        getPath: () => `/api/v1/public/weddings/${slug}`,
      },
    ];
    if (sample) {
      scenarios.push({
        name: "4. GET /{slug}?g={mã}, mỗi khách một link riêng, mở lần đầu",
        getPath: (index) => `/${slug}?g=khach-${index}`,
      });
    }

    let isPassed = true;
    for (const scenario of scenarios) {
      const isOk = await runScenario(scenario, slug, { prisma, redis });
      isPassed &&= isOk;
    }
    console.log(isPassed ? "\nĐẠT: mọi request trả 200." : "\nKHÔNG ĐẠT: có request không trả 200.");
    process.exitCode = isPassed ? 0 : 1;
  } finally {
    if (sample) {
      await sample.remove();
      const visits = Array.from(
        { length: concurrency },
        (_, index) => `view:${sample.id}:${getGuestAddress(index)}`,
      );
      await redis.del(`wedding:public:${sample.slug}`, ...visits);
    }
    await prisma.$disconnect();
    redis.disconnect();
  }
}

main().catch((error) => fail(error instanceof Error ? error.message : String(error)));
