import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Party } from "@/models";
import { adminPartySchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { emitCandidateUpdate } from "@/lib/events/candidateBus";
import {
  apiError,
  apiSuccess,
  isValidObjectId,
  sanitizeMongoInput,
} from "@/lib/utils/security";

export const dynamic = "force-dynamic";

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
  if (!isValidObjectId(id)) return apiError("Invalid party ID", 400);

  const rawBody = await req.json().catch(() => null);
  const parsed = adminPartySchema.partial().safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Invalid party payload";
    return apiError(firstIssue, 400);
  }

  await connectToDatabase();

  if (parsed.data.abbreviation) {
    const conflict = await Party.exists({
      abbreviation: parsed.data.abbreviation,
      _id: { $ne: id },
    });
    if (conflict) {
      return apiError("Another party already uses this abbreviation", 409);
    }
  }

  const updateSet: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateSet.name = parsed.data.name;
  if (parsed.data.abbreviation !== undefined) {
    updateSet.abbreviation = parsed.data.abbreviation;
  }
  if (parsed.data.description !== undefined) {
    updateSet.description = parsed.data.description;
  }
  if (parsed.data.status !== undefined) updateSet.status = parsed.data.status;
  if (parsed.data.logo !== undefined) updateSet.logo = parsed.data.logo || "";
  if (parsed.data.logoPublicId !== undefined) {
    updateSet.logoPublicId = parsed.data.logoPublicId || "";
  }

  const updated = await Party.findByIdAndUpdate(
    id,
    { $set: updateSet },
    { new: true }
  ).lean();

  if (!updated) return apiError("Party not found", 404);

  await recordAuditLog({
    actorId: isValidObjectId(adminUser.id) ? adminUser.id : null,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "PARTY_UPDATED",
    targetType: "Party",
    targetId: id,
    metadata: { updatedFields: Object.keys(updateSet) },
  });

  emitCandidateUpdate({ partyId: id, reason: "party_updated" });

  return apiSuccess({
    id: String(updated._id),
    name: updated.name,
    abbreviation: updated.abbreviation,
    logo: updated.logo || "",
    logoPublicId: updated.logoPublicId || "",
    description: updated.description || "",
    status: updated.status,
  });
}
