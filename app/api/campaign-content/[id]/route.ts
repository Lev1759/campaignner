import { NextRequest } from "next/server";
import { requireCandidateAccess } from "@/lib/auth/session";
import { CampaignContent } from "@/models";
import { campaignContentUpdateSchema } from "@/lib/validation/schemas";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { recordAuditLog } from "@/services/auditService";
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
  try {
    const { user, candidate } = await requireCandidateAccess();
    const { id } = await context.params;
    if (!isValidObjectId(id)) return apiError("Invalid content ID", 400);

    const item = await CampaignContent.findById(id);
    if (!item) return apiError("Content item not found", 404);

    if (
      user.role !== "admin" &&
      (!candidate || String(item.candidateId) !== String(candidate._id))
    ) {
      return apiError("You do not own this content item", 403);
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = campaignContentUpdateSchema.safeParse(sanitizeMongoInput(rawBody));
    if (!parsed.success) {
      return apiError("Validation failed", 400);
    }

    if (parsed.data.title !== undefined) item.title = parsed.data.title;
    if (parsed.data.caption !== undefined) item.caption = parsed.data.caption;
    if (parsed.data.altText !== undefined) item.altText = parsed.data.altText;
    if (parsed.data.status !== undefined) {
      if (
        parsed.data.status === "published" &&
        candidate?.publishingSuspended &&
        user.role !== "admin"
      ) {
        return apiError("Publishing privileges are suspended", 403);
      }
      item.status = parsed.data.status;
      if (parsed.data.status === "published" && !item.publishedAt) {
        item.publishedAt = new Date();
      }
    }

    await item.save();

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "CAMPAIGN_CONTENT_UPDATED",
      targetType: "CampaignContent",
      targetId: String(item._id),
      metadata: { status: item.status },
    });

    return apiSuccess({ ...item.toObject(), id: String(item._id) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    if (msg === "FORBIDDEN") return apiError("Candidate access required", 403);
    return apiError("Failed to update content", 500);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user, candidate } = await requireCandidateAccess();
    const { id } = await context.params;
    if (!isValidObjectId(id)) return apiError("Invalid content ID", 400);

    const item = await CampaignContent.findById(id);
    if (!item) return apiError("Content item not found", 404);

    if (
      user.role !== "admin" &&
      (!candidate || String(item.candidateId) !== String(candidate._id))
    ) {
      return apiError("You do not own this content item", 403);
    }

    if (item.mediaPublicId) {
      await deleteCloudinaryAsset(
        item.mediaPublicId,
        item.contentType === "video" ? "video" : "image"
      );
    }

    await CampaignContent.deleteOne({ _id: item._id });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "CAMPAIGN_CONTENT_DELETED",
      targetType: "CampaignContent",
      targetId: id,
    });

    return apiSuccess({ deleted: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    if (msg === "FORBIDDEN") return apiError("Candidate access required", 403);
    return apiError("Failed to delete content", 500);
  }
}
