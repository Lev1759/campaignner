import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CampaignContent, Candidate } from "@/models";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { recordAuditLog } from "@/services/auditService";
import { apiError, apiSuccess, isValidObjectId } from "@/lib/utils/security";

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
  if (!isValidObjectId(id)) return apiError("Invalid content ID", 400);

  const body = (await req.json().catch(() => null)) as {
    status?: "draft" | "published" | "archived";
    suspendCandidatePublishing?: boolean;
  } | null;

  await connectToDatabase();
  const item = await CampaignContent.findById(id);
  if (!item) return apiError("Content item not found", 404);

  if (body?.status) {
    item.status = body.status;
    await item.save();
  }

  if (typeof body?.suspendCandidatePublishing === "boolean") {
    await Candidate.updateOne(
      { _id: item.candidateId },
      { $set: { publishingSuspended: body.suspendCandidatePublishing } }
    );
  }

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "ADMIN_CONTENT_MODERATED",
    targetType: "CampaignContent",
    targetId: id,
    metadata: body || {},
  });

  return apiSuccess({ id: String(item._id), status: item.status });
}

export async function DELETE(
  _req: NextRequest,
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
  if (!isValidObjectId(id)) return apiError("Invalid content ID", 400);

  await connectToDatabase();
  const item = await CampaignContent.findById(id);
  if (!item) return apiError("Content item not found", 404);

  if (item.mediaPublicId) {
    await deleteCloudinaryAsset(
      item.mediaPublicId,
      item.contentType === "video" ? "video" : "image"
    );
  }

  await CampaignContent.deleteOne({ _id: item._id });

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "ADMIN_CONTENT_REMOVED",
    targetType: "CampaignContent",
    targetId: id,
    metadata: { title: item.title },
  });

  return apiSuccess({ deleted: true });
}
