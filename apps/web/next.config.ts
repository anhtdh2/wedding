import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
        hostname: "cdn.happywed.vn",
      },
    ],
  },
};

export default nextConfig;
