import { NextRequest } from "next/server";
import { requireCandidateAccess } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CampaignContent } from "@/models";
import { campaignContentCreateSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { apiError, apiSuccess, isValidObjectId, sanitizeMongoInput } from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  if (!isMongoConfigured()) {
    return apiSuccess({ items: [] });
  }
  const candidateIdParam = new URL(req.url).searchParams.get("candidateId");

  if (candidateIdParam) {
    if (!isValidObjectId(candidateIdParam)) {
      return apiError("Invalid candidateId", 400);
    }
    await connectToDatabase();
    const items = await CampaignContent.find({
      candidateId: candidateIdParam,
      status: "published",
    })
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();
    return apiSuccess({
      items: items.map((c) => ({ ...c, id: String(c._id) })),
    });
  }

  try {
    const { candidate } = await requireCandidateAccess();
    if (!candidate) return apiError("Candidate profile not found", 404);
    const items = await CampaignContent.find({ candidateId: candidate._id })
      .sort({ createdAt: -1 })
      .lean();
    return apiSuccess({
      items: items.map((c) => ({ ...c, id: String(c._id) })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    if (msg === "FORBIDDEN") return apiError("Candidate access required", 403);
    return apiError("Failed to fetch campaign content", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user, candidate } = await requireCandidateAccess();
    if (!candidate) {
      return apiError("Candidate profile not found", 404);
    }
    if (candidate.publishingSuspended) {
      return apiError(
        "Publishing privileges for this candidate profile are currently suspended.",
        403
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = campaignContentCreateSchema.safeParse(sanitizeMongoInput(rawBody));
    if (!parsed.success) {
      return apiError(
        "Validation failed",
        400,
        parsed.error.flatten().fieldErrors as Record<string, string[]>
      );
    }

    const data = parsed.data;
    const item = await CampaignContent.create({
      candidateId: candidate._id,
      title: data.title,
      caption: data.caption || undefined,
      contentType: data.contentType,
      mediaUrl: data.mediaUrl || undefined,
      mediaPublicId: data.mediaPublicId || undefined,
      thumbnailUrl: data.thumbnailUrl || undefined,
      altText: data.altText || undefined,
      status: data.status,
      createdBy: user.id,
      publishedAt: data.status === "published" ? new Date() : null,
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "CAMPAIGN_CONTENT_CREATED",
      targetType: "CampaignContent",
      targetId: String(item._id),
      metadata: { status: item.status, contentType: item.contentType },
    });

    return apiSuccess({ ...item.toObject(), id: String(item._id) }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    if (msg === "FORBIDDEN") return apiError("Candidate access required", 403);
    return apiError("Failed to create campaign content", 500);
  }
}
