import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { AuditLog } from "@/models";
import {
  AdminAuditLogsClient,
  type AuditLogRow,
} from "@/components/admin/AdminAuditLogsClient";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  let initialLogs: AuditLogRow[] = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await AuditLog.find({})
      .sort({ timestamp: -1 })
      .limit(150)
      .lean();
    initialLogs = docs.map((l) => ({
      id: String(l._id),
      actorEmail: l.actorEmail,
      actorRole: l.actorRole,
      action: l.action,
      targetType: l.targetType,
      targetId: l.targetId,
      timestamp: l.timestamp.toISOString(),
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Immutable Audit Logs
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Chronological record of verification changes, application reviews,
          user moderation, and administrative actions.
        </p>
      </div>

      <AdminAuditLogsClient initialLogs={initialLogs} />
    </div>
  );
}
