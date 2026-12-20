import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { AuditLog } from "@/models";
import { apiError, apiSuccess, escapeRegex } from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) return apiSuccess({ logs: [] });

  const action = new URL(req.url).searchParams.get("action")?.trim();
  const query: Record<string, unknown> = {};
  if (action) {
    query.action = new RegExp(escapeRegex(action), "i");
  }

  await connectToDatabase();
  const logs = await AuditLog.find(query)
    .sort({ timestamp: -1 })
    .limit(150)
    .lean();

  return apiSuccess({
    logs: logs.map((l) => ({
      id: String(l._id),
      actorEmail: l.actorEmail,
      actorRole: l.actorRole,
      action: l.action,
      targetType: l.targetType,
      targetId: l.targetId,
      timestamp: l.timestamp.toISOString(),
      metadata: l.metadata || {},
    })),
  });
}
