import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { PlatformSettings } from "@/models";
import { getPlatformSettings } from "@/services/settingsService";
import { adminSettingsSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { apiError, apiSuccess, sanitizeMongoInput } from "@/lib/utils/security";

export async function GET() {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  const settings = await getPlatformSettings();
  return apiSuccess(settings);
}

export async function PATCH(req: NextRequest) {
  let adminUser;
  try {
    adminUser = await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) return apiError("Database not configured", 503);

  const rawBody = await req.json().catch(() => null);
  const parsed = adminSettingsSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError(
      "Validation failed",
      400,
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  await connectToDatabase();
  const updated = await PlatformSettings.findOneAndUpdate(
    { key: "default" },
    {
      $set: {
        ...parsed.data,
        updatedBy: adminUser.id,
      },
    },
    { upsert: true, new: true }
  ).lean();

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "PLATFORM_SETTINGS_UPDATED",
    targetType: "PlatformSettings",
    targetId: "default",
    metadata: {
      referralAttributionWindowDays: parsed.data.referralAttributionWindowDays,
      electionCyclesCount: parsed.data.electionCycles.length,
    },
  });

  return apiSuccess(updated);
}
