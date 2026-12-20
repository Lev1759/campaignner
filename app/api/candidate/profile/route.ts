import { NextRequest } from "next/server";
import { requireCandidateAccess } from "@/lib/auth/session";
import { candidateProfileUpdateSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { emitCandidateUpdate } from "@/lib/events/candidateBus";
import { apiError, apiSuccess, sanitizeMongoInput } from "@/lib/utils/security";

export async function GET() {
  try {
    const { candidate } = await requireCandidateAccess();
    if (!candidate) {
      return apiError("No candidate profile assigned to this account", 404);
    }
    return apiSuccess(candidate);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    if (msg === "FORBIDDEN") return apiError("Candidate access required", 403);
    return apiError("Failed to load candidate profile", 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { user, candidate } = await requireCandidateAccess();
    if (!candidate) {
      return apiError("No candidate profile assigned to this account", 404);
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = candidateProfileUpdateSchema.safeParse(
      sanitizeMongoInput(rawBody)
    );
    if (!parsed.success) {
      return apiError(
        "Validation failed",
        400,
        parsed.error.flatten().fieldErrors as Record<string, string[]>
      );
    }

    // Only permitted fields can be modified by candidate (party, cycle, verification, status remain admin-only)
    candidate.bio = parsed.data.bio;
    candidate.campaignStatement = parsed.data.campaignStatement;
    if (parsed.data.image !== undefined) {
      candidate.image = parsed.data.image || undefined;
    }
    if (parsed.data.imagePublicId !== undefined) {
      candidate.imagePublicId = parsed.data.imagePublicId || undefined;
    }
    if (parsed.data.manifesto !== undefined) {
      candidate.manifesto = parsed.data.manifesto;
    }
    if (parsed.data.website !== undefined) {
      candidate.website = parsed.data.website || undefined;
    }
    if (parsed.data.contactEmail !== undefined) {
      candidate.contactEmail = parsed.data.contactEmail || undefined;
    }
    if (parsed.data.socialLinks) {
      candidate.socialLinks = {
        x: parsed.data.socialLinks.x || undefined,
        facebook: parsed.data.socialLinks.facebook || undefined,
        instagram: parsed.data.socialLinks.instagram || undefined,
        linkedin: parsed.data.socialLinks.linkedin || undefined,
      };
    }

    await candidate.save();

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "CANDIDATE_PROFILE_UPDATED",
      targetType: "Candidate",
      targetId: String(candidate._id),
    });

    emitCandidateUpdate({
      candidateId: String(candidate._id),
      reason: "updated",
    });

    return apiSuccess(candidate);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    if (msg === "FORBIDDEN") return apiError("Candidate access required", 403);
    return apiError("Failed to update candidate profile", 500);
  }
}
