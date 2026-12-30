import bcrypt from "bcryptjs";
import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { sanitizePlainText } from "@/lib/sanitize";

const registerSchema = z.object({
  name: z.string().min(2, "Họ tên tối thiểu 2 ký tự").max(100),
  email: z.string().email("Email không hợp lệ").max(150),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự").max(100),
  phone: z.string().max(24).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = registerSchema.parse(body);

    const normalizedEmail = input.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existing) {
      return apiError("CONFLICT", "Email này đã được đăng ký. Vui lòng đăng nhập.", 409);
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const created = await prisma.user.create({
      data: {
        email: normalizedEmail,
        name: sanitizePlainText(input.name, 100),
        phone: input.phone ? sanitizePlainText(input.phone, 24) : null,
        passwordHash,
        role: "USER",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return apiOk(created, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
