import bcrypt from "bcryptjs";
import { getDemoSlug, THEMES } from "@happywed/themes/registry";
import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

/** Printed in .env.example, so everybody knows it. */
const DEFAULT_ADMIN_PASSWORD = "ChangeMe123!";

async function main() {
  console.log("Seeding HappyWed database...");

  // 1. Seed Super Admin
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@happywed.vn";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  if (
    process.env.NODE_ENV === "production" &&
    adminPassword === DEFAULT_ADMIN_PASSWORD &&
    !(await prisma.user.findUnique({ where: { email: adminEmail } }))
  ) {
    throw new Error("Set SEED_ADMIN_PASSWORD to a password of your own before seeding production.");
  }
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

  // 3. Seed themes. Seconds apart, so that `createdAt` keeps the order of the registry
  const now = Date.now();
  for (const [index, theme] of THEMES.entries()) {
    const { code, name, category, tier, elements, nguHanh, styleTags } = theme;
    const defaultConfig = { ...theme.defaultConfig };
    await prisma.theme.upsert({
      where: { code },
      // Tier and tags are managed in /admin/themes: seeding again must not undo those changes
      update: { name, category, defaultConfig },
      create: {
        code,
        name,
        category,
        tier,
        previewImage: `/themes/${code}.webp`,
        demoUrl: `/${getDemoSlug(code)}`,
        elements,
        nguHanh,
        styleTags,
        defaultConfig,
        isActive: true,
        createdAt: new Date(now + index * 1000),
      },
    });
  }

  console.log(`Seed complete: Admin (${adminEmail}), PaymentConfig, and ${THEMES.length} themes.`);
}

main()
  .catch((error) => {
    console.error("Error seeding HappyWed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
