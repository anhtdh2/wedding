import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

const INITIAL_THEMES = [
  {
    code: "zodiac-fire-01",
    name: "Solstice Flame — Ánh Dương Rực Rỡ",
    category: "ASTROLOGY",
    tier: "SIGNATURE",
    previewImage: "/themes/zodiac-fire-01.webp",
    demoUrl: "/demo-zodiac-fire",
    elements: ["FIRE", "AIR"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["EDITORIAL", "EXHIBITION"],
    defaultConfig: {
      colorPalette: {
        bg: "#1A120E",
        surface: "#261B15",
        primary: "#D97742",
        accent: "#F4C27F",
        text: "#FAF3EB",
        muted: "#C4A894",
      },
      fonts: {
        display: "Cormorant Garamond",
        body: "Be Vietnam Pro",
      },
      openingStyle: "WAX_SEAL",
      sectionOrder: [
        "hero",
        "countdown",
        "loveStory",
        "eventInfo",
        "gallery",
        "rsvp",
        "guestbook",
        "weddingGift",
      ],
      enabledSections: {
        hero: true,
        countdown: true,
        loveStory: true,
        eventInfo: true,
        gallery: true,
        rsvp: true,
        guestbook: true,
        weddingGift: true,
      },
    },
  },
  {
    code: "zodiac-water-01",
    name: "Lunar Tide — Giao Hưởng Ánh Trăng",
    category: "ASTROLOGY",
    tier: "SIGNATURE",
    previewImage: "/themes/zodiac-water-01.webp",
    demoUrl: "/demo-zodiac-water",
    elements: ["WATER", "EARTH"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["MINIMAL", "FILM"],
    defaultConfig: {
      colorPalette: {
        bg: "#0F1722",
        surface: "#162233",
        primary: "#7DA2C4",
        accent: "#DCE8F2",
        text: "#F4F8FC",
        muted: "#96AEC4",
      },
      fonts: {
        display: "Playfair Display",
        body: "Be Vietnam Pro",
      },
      openingStyle: "STAR_MAP",
      sectionOrder: [
        "hero",
        "countdown",
        "loveStory",
        "eventInfo",
        "gallery",
        "rsvp",
        "guestbook",
        "weddingGift",
      ],
      enabledSections: {
        hero: true,
        countdown: true,
        loveStory: true,
        eventInfo: true,
        gallery: true,
        rsvp: true,
        guestbook: true,
        weddingGift: true,
      },
    },
  },
  {
    code: "editorial-vogue-01",
    name: "Atelier Blanc — Tạp Chí Haute Couture",
    category: "HIGH_ART",
    tier: "COUTURE",
    previewImage: "/themes/editorial-vogue-01.webp",
    demoUrl: "/demo-editorial-vogue",
    elements: ["AIR", "EARTH"],
    nguHanh: ["KIM", "THO"],
    styleTags: ["EDITORIAL", "MINIMAL", "FILM"],
    defaultConfig: {
      colorPalette: {
        bg: "#FAF8F5",
        surface: "#FFFFFF",
        primary: "#1C1917",
        accent: "#A68B6A",
        text: "#1C1917",
        muted: "#78716C",
      },
      fonts: {
        display: "Bodoni Moda",
        body: "Plus Jakarta Sans",
      },
      openingStyle: "ENVELOPE",
      sectionOrder: [
        "hero",
        "loveStory",
        "countdown",
        "eventInfo",
        "gallery",
        "rsvp",
        "guestbook",
        "weddingGift",
      ],
      enabledSections: {
        hero: true,
        countdown: true,
        loveStory: true,
        eventInfo: true,
        gallery: true,
        rsvp: true,
        guestbook: true,
        weddingGift: true,
      },
    },
  },
  {
    code: "neo-traditional-01",
    name: "Son Sắt — Tân Cổ Điển Đông Dương",
    category: "NGU_HANH",
    tier: "SIGNATURE",
    previewImage: "/themes/neo-traditional-01.webp",
    demoUrl: "/demo-neo-traditional",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["HOA", "MOC", "THO", "KIM"],
    styleTags: ["NEO_TRADITIONAL", "EXHIBITION"],
    defaultConfig: {
      colorPalette: {
        bg: "#F8F2E7",
        surface: "#FFFDF8",
        primary: "#8B1E24",
        accent: "#C59B49",
        text: "#2C1810",
        muted: "#6E584B",
      },
      fonts: {
        display: "Cormorant Garamond",
        body: "Be Vietnam Pro",
      },
      openingStyle: "WAX_SEAL",
      sectionOrder: [
        "hero",
        "countdown",
        "eventInfo",
        "loveStory",
        "gallery",
        "rsvp",
        "guestbook",
        "weddingGift",
      ],
      enabledSections: {
        hero: true,
        countdown: true,
        loveStory: true,
        eventInfo: true,
        gallery: true,
        rsvp: true,
        guestbook: true,
        weddingGift: true,
      },
    },
  },
] as const;

async function main() {
  console.log("Seeding HappyWed database...");

  // 1. Seed Super Admin
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@happywed.vn";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "HappyWed Super Admin",
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  // 2. Seed Default PaymentConfig (Manual QR Admin)
  await prisma.paymentConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      qrImageUrl: "/placeholder-admin-qr.png",
      bankName: "Vietcombank",
      accountNumber: "0000000000",
      accountName: "CONG TY HAPPYWED",
      transferNote: "HW {ORDER_CODE}",
      isActive: true,
    },
  });

  // 3. Seed Initial High-Art Themes
  for (const theme of INITIAL_THEMES) {
    await prisma.theme.upsert({
      where: { code: theme.code },
      update: {
        name: theme.name,
        category: theme.category,
        tier: theme.tier,
        elements: [...theme.elements],
        nguHanh: [...theme.nguHanh],
        styleTags: [...theme.styleTags],
        defaultConfig: theme.defaultConfig,
      },
      create: {
        code: theme.code,
        name: theme.name,
        category: theme.category,
        tier: theme.tier,
        previewImage: theme.previewImage,
        demoUrl: theme.demoUrl,
        elements: [...theme.elements],
        nguHanh: [...theme.nguHanh],
        styleTags: [...theme.styleTags],
        defaultConfig: theme.defaultConfig,
        isActive: true,
      },
    });
  }

  console.log(`Seed complete: Admin (${adminEmail}), PaymentConfig, and ${INITIAL_THEMES.length} themes.`);
}

main()
  .catch((error) => {
    console.error("Error seeding HappyWed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
