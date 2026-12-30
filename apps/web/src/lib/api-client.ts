interface ApiResult<T> {
  success: boolean;
  data?: T;
  error?: { message: string };
}

/** Calls this app's API and returns `data`; throws an Error with a message for the user. */
export async function requestApi<T>(url: string, init: RequestInit): Promise<T> {
  let result: ApiResult<T>;
  try {
    const response = await fetch(url, init);
    result = (await response.json()) as ApiResult<T>;
  } catch {
    throw new Error("Lỗi kết nối máy chủ. Vui lòng thử lại.");
  }
  if (!result.success || result.data === undefined) {
    throw new Error(result.error?.message ?? "Đã xảy ra lỗi. Vui lòng thử lại.");
  }
  return result.data;
}
