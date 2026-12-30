import { NextResponse } from "next/server";
import { prisma } from "@happywed/database";
import { isRedisReachable } from "@/lib/redis";
import { withTimeout } from "@/lib/timeout";

export const dynamic = "force-dynamic";

const CHECK_TIMEOUT_MS = 3000;

async function isDatabaseReachable(): Promise<boolean> {
  try {
    await withTimeout(prisma.$queryRaw`SELECT 1`, CHECK_TIMEOUT_MS);
    return true;
  } catch (error) {
    // Only the kind of error: the message can hold the database address
    console.error("[ThiepHong Health] database:", error instanceof Error ? error.name : "unknown");
    return false;
  }
}

/**
 * For uptime monitors: 200 while the database answers, 503 when it does not. Without Redis the site
 * still works, only slower, so that is reported and not an outage.
 */
export async function GET() {
  const [hasDatabase, hasRedis] = await Promise.all([
    isDatabaseReachable(),
    isRedisReachable(CHECK_TIMEOUT_MS),
  ]);
  return NextResponse.json(
    {
      success: hasDatabase,
      data: {
        status: hasDatabase ? "ok" : "error",
        database: hasDatabase ? "ok" : "error",
        redis: hasRedis ? "ok" : "fallback",
        timestamp: new Date().toISOString(),
      },
    },
    { status: hasDatabase ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
