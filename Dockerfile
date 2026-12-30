# syntax=docker/dockerfile:1

# Debian, not Alpine: sharp and Prisma ship ready-made files for it
FROM node:20-bookworm-slim AS base
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# ---------- Everything needed to build ----------
FROM base AS build
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

# Dependencies first: they are installed again only when one of these files changes
COPY .npmrc package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages/astrology/package.json packages/astrology/
COPY packages/database/package.json packages/database/
COPY packages/themes/package.json packages/themes/
COPY packages/ui/package.json packages/ui/
RUN pnpm install --frozen-lockfile

COPY . .

# These two are written into the build (links, sitemap, Content-Security-Policy).
# Changing either means building the image again.
ARG NEXT_PUBLIC_APP_URL
ARG R2_PUBLIC_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL R2_PUBLIC_URL=$R2_PUBLIC_URL STANDALONE_BUILD=true
RUN test -n "$NEXT_PUBLIC_APP_URL" || (echo "Missing --build-arg NEXT_PUBLIC_APP_URL" && exit 1)
RUN pnpm build

# ---------- One-off: creates the tables, then the admin, packages and themes ----------
FROM build AS migrate
CMD ["sh", "-c", "pnpm --filter @happywed/database db:migrate:deploy && pnpm db:seed"]

# ---------- The web server ----------
FROM base AS web
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/v1/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "apps/web/server.js"]
