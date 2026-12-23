import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { generateOnboardingToken } from "@/lib/auth/invitations";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, CandidateApplication, Party } from "@/models";
import { adminReviewApplicationSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { sendTransactionalEmail } from "@/lib/email/resend";
import {
  buildAdditionalInfoRequestedEmail,
  buildCandidateApplicationApprovedEmail,
  buildCandidateApplicationRejectedEmail,
  buildCandidateOnboardingInviteEmail,
} from "@/lib/email/templates";
import {
  apiError,
  apiSuccess,
  isValidObjectId,
  sanitizeMongoInput,
  slugify,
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
  if (!isValidObjectId(id)) return apiError("Invalid application ID", 400);

  const rawBody = await req.json().catch(() => null);
  const parsed = adminReviewApplicationSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError("Invalid review action", 400);
  }

  await connectToDatabase();
  const application = await CandidateApplication.findById(id);
  if (!application) return apiError("Application not found", 404);

  const { action, adminNotes } = parsed.data;
  const now = new Date();
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    req.nextUrl.origin;

  if (adminNotes !== undefined) {
    application.adminNotes = adminNotes;
  }
  application.reviewedBy = adminUser.id as never;
  application.reviewedAt = now;

  if (action === "approve") {
    let partyId = application.partyId;
    if (!partyId) {
      let partyDoc = await Party.findOne({
        $or: [
          { abbreviation: application.partyName.toUpperCase() },
          { name: application.partyName },
        ],
      });
      if (!partyDoc) {
        partyDoc = await Party.create({
          name: application.partyName,
          abbreviation: application.partyName.slice(0, 10).toUpperCase(),
          status: "active",
        });
      }
      partyId = partyDoc._id;
    }

    const baseSlug = slugify(application.applicantName) || "candidate";
    let slug = baseSlug;
    let counter = 1;
    while (await Candidate.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    let candidate = application.candidateId
      ? await Candidate.findById(application.candidateId)
      : null;

    if (!candidate) {
      candidate = await Candidate.create({
        fullName: application.applicantName,
        slug,
        bio: application.introduction,
        campaignStatement: application.introduction.slice(0, 280),
        partyId,
        position: application.position,
        state: application.state,
        constituency: application.constituency,
        electionCycle: application.electionCycle,
        manifesto: application.additionalInformation || "",
        website: application.website,
        contactEmail: application.email,
        status: "approved",
        verification: "verified",
        applicationId: application._id,
      });
    } else {
      candidate.status = "approved";
      candidate.verification = "verified";
      await candidate.save();
    }

    const { rawToken, tokenHash, expiresAt } = generateOnboardingToken();

    application.status = "approved";
    application.candidateId = candidate._id;
    application.invitationTokenHash = tokenHash;
    application.invitationExpiresAt = expiresAt;
    application.invitationUsedAt = null;
    await application.save();

    const onboardingUrl = `${appUrl}/candidate/onboarding?token=${encodeURIComponent(rawToken)}`;

    const approvedMail = buildCandidateApplicationApprovedEmail(
      application.applicantName,
      application.reference,
      onboardingUrl
    );
    const inviteMail = buildCandidateOnboardingInviteEmail(
      application.applicantName,
      candidate.slug,
      onboardingUrl
    );

    await Promise.all([
      sendTransactionalEmail({
        to: application.email,
        subject: approvedMail.subject,
        html: approvedMail.html,
        dedupeKey: `app-approved:${application.reference}`,
      }),
      sendTransactionalEmail({
        to: application.email,
        subject: inviteMail.subject,
        html: inviteMail.html,
        dedupeKey: `app-invite:${application.reference}`,
      }),
    ]);

    await recordAuditLog({
      actorId: adminUser.id,
      actorEmail: adminUser.email,
      actorRole: adminUser.role,
      action: "CANDIDATE_APPLICATION_APPROVED",
      targetType: "CandidateApplication",
      targetId: id,
      metadata: {
        reference: application.reference,
        candidateId: String(candidate._id),
      },
    });

    return apiSuccess({
      status: application.status,
      candidateId: String(candidate._id),
      candidateSlug: candidate.slug,
      onboardingUrl,
    });
  }

  if (action === "reject") {
    application.status = "rejected";
    await application.save();

    const mail = buildCandidateApplicationRejectedEmail(
      application.applicantName,
      application.reference,
      adminNotes
    );
    await sendTransactionalEmail({
      to: application.email,
      subject: mail.subject,
      html: mail.html,
      dedupeKey: `app-rejected:${application.reference}`,
    });
  } else if (action === "additional_information_required") {
    application.status = "additional_information_required";
    await application.save();

    const mail = buildAdditionalInfoRequestedEmail(
      application.applicantName,
      application.reference,
      adminNotes || "Please provide updated verification documents."
    );
    await sendTransactionalEmail({
      to: application.email,
      subject: mail.subject,
      html: mail.html,
      dedupeKey: `app-info:${application.reference}:${now.getTime()}`,
    });
  } else {
    application.status = action === "archive" ? "archived" : "under_review";
    await application.save();
  }

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: `CANDIDATE_APPLICATION_${action.toUpperCase()}`,
    targetType: "CandidateApplication",
    targetId: id,
    metadata: { reference: application.reference },
  });

  return apiSuccess({
    status: application.status,
  });
}
