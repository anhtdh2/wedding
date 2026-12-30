import { apiOk } from "@/lib/api-response";

export async function GET() {
  return apiOk({
    service: "happywed-web",
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}
