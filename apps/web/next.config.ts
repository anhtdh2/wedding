import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security-headers";

// Load monorepo root .env / .env.local so `apps/web` shares root configuration seamlessly
function loadRootEnvFile(filePath: string) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(currentDir, "../..");
loadRootEnvFile(path.join(repoRoot, ".env.local"));
loadRootEnvFile(path.join(repoRoot, ".env"));

const nextConfig: NextConfig = {
  // Opt-in, for the Docker image: `next start` does not work with a standalone build
  ...(process.env.STANDALONE_BUILD === "true"
    ? {
        output: "standalone",
        outputFileTracingRoot: repoRoot,
        // Loaded by path at run time, so Next.js does not see that it is needed
        outputFileTracingIncludes: {
          "/**": [
            "../../node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client/*.so.node",
          ],
        },
      }
    : {}),
  transpilePackages: [
    "@happywed/ui",
    "@happywed/themes",
    "@happywed/astrology",
    "@happywed/database",
  ],
  serverExternalPackages: ["sharp", "@prisma/client", "bcryptjs"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "cdn.happywed.vn",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        // Written into the build: a new R2_PUBLIC_URL needs a new build
        headers: buildSecurityHeaders({
          mediaUrl: process.env.R2_PUBLIC_URL,
          isDevelopment: process.env.NODE_ENV === "development",
        }),
      },
    ];
  },
};

export default nextConfig;
