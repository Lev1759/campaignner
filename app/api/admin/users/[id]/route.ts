import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { User } from "@/models";
import { adminUserActionSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { buildAccountSecurityNotificationEmail } from "@/lib/email/templates";
import {
  apiError,
  apiSuccess,
  isValidObjectId,
  sanitizeMongoInput,
} from "@/lib/utils/security";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  let adminUser;
  try {
    adminUser = await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) return apiError("Database not configured", 503);

  const { id } = await context.params;
  if (!isValidObjectId(id)) return apiError("Invalid user ID", 400);

  if (id === adminUser.id) {
    return apiError("Administrators cannot suspend or restrict their own account", 400);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = adminUserActionSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError("Invalid user status action", 400);
  }

  await connectToDatabase();
  const updated = await User.findByIdAndUpdate(
    id,
    {
      $set: {
        status: parsed.data.status,
        restrictionReason:
          parsed.data.status === "active"
            ? ""
            : parsed.data.restrictionReason || "Administrative action",
      },
    },
    { new: true }
  );

  if (!updated) return apiError("User not found", 404);

  const mail = buildAccountSecurityNotificationEmail(
    updated.name,
    `Your Campaignner account status was updated to "${updated.status}"${
      updated.restrictionReason ? ` (${updated.restrictionReason})` : ""
    }.`
  );
  await sendTransactionalEmail({
    to: updated.email,
    subject: mail.subject,
    html: mail.html,
    dedupeKey: `user-status:${id}:${updated.status}`,
  });

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: `USER_STATUS_${parsed.data.status.toUpperCase()}`,
    targetType: "User",
    targetId: id,
    metadata: { reason: parsed.data.restrictionReason || "" },
  });

  return apiSuccess({
    id: String(updated._id),
    status: updated.status,
    restrictionReason: updated.restrictionReason || "",
  });
}
