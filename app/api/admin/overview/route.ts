import { requireAdmin } from "@/lib/auth/session";
import { getAdminOverviewSnapshot } from "@/services/trafficService";
import { apiError, apiSuccess } from "@/lib/utils/security";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  const snapshot = await getAdminOverviewSnapshot();
  return apiSuccess(snapshot);
}
