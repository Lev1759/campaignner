import { AuditLog } from "@/models";
import { connectToDatabase } from "@/lib/db/mongoose";
import { logServerEvent } from "@/lib/utils/security";

export async function recordAuditLog(params: {
  actorId?: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    const db = await connectToDatabase();
    if (!db) return;

    await AuditLog.create({
      actorId: params.actorId || null,
      actorEmail: params.actorEmail.toLowerCase(),
      actorRole: params.actorRole,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      timestamp: new Date(),
      metadata: params.metadata ?? {},
    });
  } catch (err) {
    logServerEvent("error", "audit", "Failed to write audit log", {
      action: params.action,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
