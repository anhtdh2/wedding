import { prisma } from "@happywed/database";
import { apiOk, handleApiError } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const tier = searchParams.get("tier") || undefined;
    const element = searchParams.get("element")?.toUpperCase() || undefined;
    const nguHanh = searchParams.get("nguHanh")?.toUpperCase() || undefined;

    const themes = await prisma.theme.findMany({
      where: {
        isActive: true,
        ...(category ? { category } : {}),
        ...(tier ? { tier } : {}),
        ...(element ? { elements: { has: element } } : {}),
        ...(nguHanh ? { nguHanh: { has: nguHanh } } : {}),
      },
      orderBy: { createdAt: "asc" },
    });

    return apiOk(themes);
  } catch (error) {
    return handleApiError(error);
  }
}
