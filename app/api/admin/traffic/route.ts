import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { getTrafficAnalytics } from "@/services/trafficService";
import { apiError, apiSuccess } from "@/lib/utils/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "24h";
  const start = searchParams.get("start");
  const end = searchParams.get("end");

  const payload = await getTrafficAnalytics(range, start, end);
  return apiSuccess(payload);
}
