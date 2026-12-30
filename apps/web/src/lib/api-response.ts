import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isMissingRow } from "./prisma-error";

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function apiOk<T>(data: T, status = 200) {
  return NextResponse.json<ApiSuccess<T>>({ success: true, data }, { status });
}

export function apiError(code: string, message: string, status = 400, details?: unknown) {
  return NextResponse.json<ApiErrorBody>(
    {
      success: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status },
  );
}

/** Thrown to stop a transaction and answer with this error. */
export class ApiFailure extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiFailure) {
    return apiError(error.code, error.message, error.status);
  }
  if (error instanceof ZodError) {
    return apiError(
      "VALIDATION_ERROR",
      "Dữ liệu đầu vào không hợp lệ.",
      400,
      error.flatten().fieldErrors,
    );
  }
  // The row to change or delete is gone, or belongs to another invitation
  if (isMissingRow(error)) {
    return apiError("NOT_FOUND", "Không tìm thấy dữ liệu cần thao tác.", 404);
  }
  console.error("[ThiepHong API Error]", error);
  return apiError("INTERNAL_ERROR", "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.", 500);
}

export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip") || "unknown";
}
