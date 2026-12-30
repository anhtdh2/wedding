# Thiệp Hồng — Digital Wedding Hub (High-Art & Astrology)

Monorepo Fullstack TypeScript cho nền tảng thiệp cưới kỹ thuật số **Thiệp Hồng** (tên kỹ thuật của gói, bảng và kho ảnh vẫn là `happywed`), triển khai theo đặc tả [happywed---software-requirements-specification-srs.md](./happywed---software-requirements-specification-srs.md).

## Kiến trúc Monorepo

```text
happywed/
├── package.json                  # Root pnpm scripts & Turborepo orchestration
├── pnpm-workspace.yaml           # Workspaces: apps/*, packages/*
├── turbo.json                    # Turborepo task graph
├── tsconfig.base.json            # Strict TypeScript base config
├── docker-compose.yml            # PostgreSQL 16 + Redis 7 cho local dev
├── .env.example                  # Mẫu biến môi trường (DB, Redis, R2, Auth.js)
├── apps/
│   └── web/                      # Next.js 15 App Router + Tailwind CSS v4 + REST API v1
│       └── src/
│           ├── app/
│           │   ├── (marketing)/  # Landing, Kho mẫu (/themes), Cung & Mệnh (/astrology), Bảng giá (/pricing)
│           │   ├── (auth)/       # /login, /register
│           │   ├── (dashboard)/  # Couple Workspace (/dashboard)
│           │   ├── builder/[id]/ # Hybrid 2-Column Builder + Mobile/Desktop Live Preview
│           │   ├── admin/        # Super Admin Portal (Duyệt đơn QR, Cấu hình QR, Themes)
│           │   ├── [slug]/       # Thiệp cưới Public (SSR + Dynamic Zalo OG Tags + ?g=code)
│           │   └── api/v1/       # Toàn bộ REST API Route Handlers chuẩn { success, data, error }
│           ├── components/       # UI components riêng cho web app
│           ├── hooks/            # useAutoSave, useAudioController, useDeviceCapability
│           └── lib/              # Auth.js v5, Redis Cache/RateLimit, Cloudflare R2, Sharp Image Pipeline, Sanitizer
└── packages/
    ├── database/                 # @happywed/database (Prisma Schema + Seed Super Admin, PaymentConfig & 4 Themes)
    ├── astrology/                # @happywed/astrology (12 Cung, 4 Nguyên tố, Âm lịch VN, Can Chi, Ngũ Hành Nạp Âm, Matcher)
    ├── themes/                   # @happywed/themes (Theme-as-Code Registry, Zod Content Schema, Shared Modals, 4 Templates)
    └── ui/                       # @happywed/ui (Shared Design System & Radix/Tailwind primitives)
```

## Khởi chạy nhanh (Quick Start)

1. **Cài đặt dependencies:**
   ```bash
   pnpm install
   ```

2. **Tạo file môi trường & bật PostgreSQL + Redis cục bộ:**
   ```bash
   cp .env.example .env
   docker compose up -d
   ```

3. **Sinh Prisma Client, đẩy schema & seed dữ liệu ban đầu:**
   ```bash
   pnpm db:generate
   pnpm db:push
   pnpm db:seed
   ```

4. **Chạy môi trường phát triển:**
   ```bash
   pnpm dev
   ```

## Kiểm thử & Kiểm tra chất lượng

```bash
pnpm test        # Unit tests cho @happywed/astrology (Zodiac, Âm lịch Giao thừa Tết, Ngũ Hành, Theme Ranking)
pnpm typecheck   # Kiểm tra TypeScript toàn bộ Monorepo
pnpm build       # Build production Next.js 15 + tất cả packages
```

## Đưa lên máy chủ thật

Xem [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md): biến môi trường, Docker, sao lưu, theo dõi và danh sách kiểm tra trước khi mở bán.
