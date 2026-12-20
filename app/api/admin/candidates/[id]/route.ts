import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, Party, User } from "@/models";
import { adminCandidateActionSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { buildCandidateStatusOrVerificationEmail } from "@/lib/email/templates";
import { emitCandidateUpdate } from "@/lib/events/candidateBus";
import {
  apiError,
  apiSuccess,
  isValidObjectId,
  sanitizeMongoInput,
} from "@/lib/utils/security";

export const dynamic = "force-dynamic";

function serializeAdminCandidate(
  c: {
    _id: unknown;
    fullName: string;
    slug: string;
    image?: string;
    imagePublicId?: string;
    bio?: string;
    campaignStatement?: string;
    manifesto?: string;
    partyId: unknown;
    position: string;
    state: string;
    constituency: string;
    electionCycle: string;
    website?: string;
    contactEmail?: string;
    socialLinks?: {
      x?: string;
      facebook?: string;
      instagram?: string;
      linkedin?: string;
    };
    status: string;
    verification: string;
    featured?: boolean;
    publishingSuspended?: boolean;
    endorsementCount?: number;
    shareCount?: number;
    serialNumber?: number;
    age?: number;
    gender?: string;
    pwd?: string;
    qualifications?: string;
    runningMate?: string;
    runningMateAge?: number;
    runningMateGender?: string;
    runningMatePwd?: string;
    runningMateQualifications?: string;
    remarks?: string;
    createdAt?: Date;
    updatedAt?: Date;
  }
) {
  const populated =
    c.partyId && typeof c.partyId === "object" && "_id" in c.partyId
      ? (c.partyId as {
          _id: unknown;
          name?: string;
          abbreviation?: string;
          logo?: string;
          description?: string;
          status?: string;
        })
      : null;

  return {
    id: String(c._id),
    fullName: c.fullName,
    slug: c.slug,
    image: c.image || "",
    imagePublicId: c.imagePublicId || "",
    bio: c.bio || "",
    campaignStatement: c.campaignStatement || "",
    manifesto: c.manifesto || "",
    partyId: populated ? String(populated._id) : String(c.partyId || ""),
    party: populated
      ? {
          id: String(populated._id),
          name: populated.name || "",
          abbreviation: populated.abbreviation || "",
          logo: populated.logo || "",
          description: populated.description || "",
          status: populated.status || "active",
        }
      : null,
    position: c.position,
    state: c.state,
    constituency: c.constituency,
    electionCycle: c.electionCycle,
    website: c.website || "",
    contactEmail: c.contactEmail || "",
    socialLinks: {
      x: c.socialLinks?.x || "",
      facebook: c.socialLinks?.facebook || "",
      instagram: c.socialLinks?.instagram || "",
      linkedin: c.socialLinks?.linkedin || "",
    },
    status: c.status || "pending",
    verification: c.verification || "unverified",
    featured: Boolean(c.featured),
    publishingSuspended: Boolean(c.publishingSuspended),
    endorsementCount: Number(c.endorsementCount ?? 0),
    shareCount: Number(c.shareCount ?? 0),
    serialNumber: c.serialNumber ?? null,
    age: c.age ?? null,
    gender: c.gender || "",
    pwd: c.pwd || "",
    qualifications: c.qualifications || "",
    runningMate: c.runningMate || "",
    runningMateAge: c.runningMateAge ?? null,
    runningMateGender: c.runningMateGender || "",
    runningMatePwd: c.runningMatePwd || "",
    runningMateQualifications: c.runningMateQualifications || "",
    remarks: c.remarks || "",
    createdAt: c.createdAt ? c.createdAt.toISOString() : null,
    updatedAt: c.updatedAt ? c.updatedAt.toISOString() : null,
  };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) return apiError("Database not configured", 503);

  const { id } = await context.params;
  if (!isValidObjectId(id)) return apiError("Invalid candidate ID", 400);

  await connectToDatabase();
  const candidate = await Candidate.findById(id)
    .populate("partyId", "name abbreviation logo description status")
    .lean();

  if (!candidate) return apiError("Candidate not found", 404);

  return apiSuccess(serializeAdminCandidate(candidate));
}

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
  if (!isValidObjectId(id)) return apiError("Invalid candidate ID", 400);

  const rawBody = await req.json().catch(() => null);
  const parsed = adminCandidateActionSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Invalid update payload";
    return apiError(firstIssue, 400);
  }

  await connectToDatabase();
  const candidate = await Candidate.findById(id);
  if (!candidate) return apiError("Candidate not found", 404);

  const prevStatus = candidate.status;
  const prevVerification = candidate.verification;

  const updates = parsed.data;

  if (updates.slug !== undefined && updates.slug !== candidate.slug) {
    const slugConflict = await Candidate.exists({
      slug: updates.slug,
      _id: { $ne: candidate._id },
    });
    if (slugConflict) {
      return apiError("A candidate with this slug already exists", 409);
    }
    candidate.slug = updates.slug;
  }

  if (updates.partyId !== undefined) {
    if (!isValidObjectId(updates.partyId)) {
      return apiError("Invalid political party ID", 400);
    }
    const partyExists = await Party.exists({ _id: updates.partyId });
    if (!partyExists) {
      return apiError("Selected political party not found", 404);
    }
    candidate.partyId = updates.partyId as never;
  }

  if (updates.status !== undefined) candidate.status = updates.status;
  if (updates.verification !== undefined) candidate.verification = updates.verification;
  if (updates.featured !== undefined) candidate.featured = updates.featured;
  if (updates.publishingSuspended !== undefined) {
    candidate.publishingSuspended = updates.publishingSuspended;
  }
  if (updates.fullName !== undefined) candidate.fullName = updates.fullName;
  if (updates.image !== undefined) candidate.image = updates.image || undefined;
  if (updates.imagePublicId !== undefined) {
    candidate.imagePublicId = updates.imagePublicId || undefined;
  }
  if (updates.bio !== undefined) candidate.bio = updates.bio;
  if (updates.campaignStatement !== undefined) {
    candidate.campaignStatement = updates.campaignStatement;
  }
  if (updates.manifesto !== undefined) candidate.manifesto = updates.manifesto;
  if (updates.position !== undefined) candidate.position = updates.position;
  if (updates.state !== undefined) candidate.state = updates.state;
  if (updates.constituency !== undefined) candidate.constituency = updates.constituency;
  if (updates.electionCycle !== undefined) candidate.electionCycle = updates.electionCycle;
  if (updates.website !== undefined) candidate.website = updates.website || undefined;
  if (updates.contactEmail !== undefined) {
    candidate.contactEmail = updates.contactEmail || undefined;
  }
  if (updates.socialLinks !== undefined) {
    candidate.socialLinks = {
      x: updates.socialLinks.x || undefined,
      facebook: updates.socialLinks.facebook || undefined,
      instagram: updates.socialLinks.instagram || undefined,
      linkedin: updates.socialLinks.linkedin || undefined,
    };
  }
  if (updates.serialNumber !== undefined) {
    candidate.serialNumber = updates.serialNumber ?? undefined;
  }
  if (updates.age !== undefined) {
    candidate.age = updates.age ?? undefined;
  }
  if (updates.gender !== undefined) candidate.gender = updates.gender || undefined;
  if (updates.pwd !== undefined) candidate.pwd = updates.pwd || undefined;
  if (updates.qualifications !== undefined) {
    candidate.qualifications = updates.qualifications || undefined;
  }
  if (updates.runningMate !== undefined) {
    candidate.runningMate = updates.runningMate || undefined;
  }
  if (updates.runningMateAge !== undefined) {
    candidate.runningMateAge = updates.runningMateAge ?? undefined;
  }
  if (updates.runningMateGender !== undefined) {
    candidate.runningMateGender = updates.runningMateGender || undefined;
  }
  if (updates.runningMatePwd !== undefined) {
    candidate.runningMatePwd = updates.runningMatePwd || undefined;
  }
  if (updates.runningMateQualifications !== undefined) {
    candidate.runningMateQualifications =
      updates.runningMateQualifications || undefined;
  }
  if (updates.remarks !== undefined) candidate.remarks = updates.remarks || undefined;

  await candidate.save();

  if (
    (prevStatus !== candidate.status || prevVerification !== candidate.verification) &&
    candidate.ownerUserId
  ) {
    const owner = await User.findById(candidate.ownerUserId).select("email").lean();
    if (owner?.email) {
      const mail = buildCandidateStatusOrVerificationEmail(
        candidate.fullName,
        candidate.status,
        candidate.verification
      );
      await sendTransactionalEmail({
        to: owner.email,
        subject: mail.subject,
        html: mail.html,
      });
    }
  }

  await recordAuditLog({
    actorId: isValidObjectId(adminUser.id) ? adminUser.id : null,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "CANDIDATE_UPDATED_BY_ADMIN",
    targetType: "Candidate",
    targetId: id,
    metadata: { updatedFields: Object.keys(updates) },
  });

  const refreshed = await Candidate.findById(id)
    .populate("partyId", "name abbreviation logo description status")
    .lean();

  emitCandidateUpdate({ candidateId: id, reason: "updated" });

  if (!refreshed) {
    return apiSuccess({ id: String(candidate._id), status: candidate.status });
  }

  return apiSuccess(serializeAdminCandidate(refreshed));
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
  if (!isValidObjectId(id)) return apiError("Invalid candidate ID", 400);

  await connectToDatabase();
  const deleted = await Candidate.findByIdAndDelete(id).lean();
  if (!deleted) return apiError("Candidate not found", 404);

  await recordAuditLog({
    actorId: isValidObjectId(adminUser.id) ? adminUser.id : null,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "CANDIDATE_DELETED_BY_ADMIN",
    targetType: "Candidate",
    targetId: id,
    metadata: { fullName: deleted.fullName, slug: deleted.slug },
  });

  emitCandidateUpdate({ candidateId: id, reason: "deleted" });

  return apiSuccess({ deleted: true, id });
}
