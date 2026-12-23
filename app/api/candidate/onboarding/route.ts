import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { hashOnboardingToken } from "@/lib/auth/invitations";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, CandidateApplication, User } from "@/models";
import { recordAuditLog } from "@/services/auditService";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { buildCandidateProfileApprovedEmail } from "@/lib/email/templates";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  const token = new URL(req.url).searchParams.get("token")?.trim();
  if (!token) {
    return apiError("Invitation token is required", 400);
  }
  if (!isMongoConfigured()) {
    return apiError("Database not configured", 503);
  }

  await connectToDatabase();
  const tokenHash = hashOnboardingToken(token);
  const application = await CandidateApplication.findOne({
    invitationTokenHash: tokenHash,
    status: "approved",
  })
    .select("reference applicantName email position state partyName invitationExpiresAt invitationUsedAt")
    .lean();

  if (!application) {
    return apiError("Invalid onboarding invitation", 404);
  }
  if (application.invitationUsedAt) {
    return apiError("This onboarding invitation has already been claimed", 410);
  }
  if (
    !application.invitationExpiresAt ||
    application.invitationExpiresAt.getTime() < Date.now()
  ) {
    return apiError("This onboarding invitation has expired", 410);
  }

  return apiSuccess({
    reference: application.reference,
    applicantName: application.applicantName,
    expectedEmailHint: application.email.replace(/(.{2}).*(@.*)/, "$1***$2"),
    position: application.position,
    state: application.state,
    partyName: application.partyName,
    expiresAt: application.invitationExpiresAt.toISOString(),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Please sign in with Clerk before claiming candidate access", 401);
  }
  if (!isMongoConfigured()) {
    return apiError("Database not configured", 503);
  }

  const body = (await req.json().catch(() => null)) as { token?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  if (!token) {
    return apiError("Invitation token is required", 400);
  }

  await connectToDatabase();
  const tokenHash = hashOnboardingToken(token);

  const application = await CandidateApplication.findOne({
    invitationTokenHash: tokenHash,
    status: "approved",
  });

  if (!application) {
    return apiError("Invalid onboarding invitation", 404);
  }
  if (application.invitationUsedAt) {
    return apiError("This onboarding invitation has already been claimed", 410);
  }
  if (
    !application.invitationExpiresAt ||
    application.invitationExpiresAt.getTime() < Date.now()
  ) {
    return apiError("This onboarding invitation has expired", 410);
  }

  // Prevent claiming another person's approved application
  if (application.email.toLowerCase() !== user.email.toLowerCase()) {
    return apiError(
      "Signed-in account email does not match the approved application email.",
      403
    );
  }

  if (!application.candidateId) {
    return apiError("Approved candidate record not found", 404);
  }

  const now = new Date();
  const claimed = await CandidateApplication.findOneAndUpdate(
    {
      _id: application._id,
      invitationUsedAt: null,
    },
    {
      $set: { invitationUsedAt: now },
    },
    { new: true }
  );

  if (!claimed) {
    return apiError("This onboarding invitation has already been claimed", 410);
  }

  const [candidate] = await Promise.all([
    Candidate.findByIdAndUpdate(
      application.candidateId,
      { $set: { ownerUserId: user.id } },
      { new: true }
    ),
    User.findByIdAndUpdate(user.id, {
      $set: { role: user.role === "admin" ? "admin" : "candidate" },
    }),
  ]);

  if (candidate) {
    const mail = buildCandidateProfileApprovedEmail(
      candidate.fullName,
      candidate.slug
    );
    await sendTransactionalEmail({
      to: user.email,
      subject: mail.subject,
      html: mail.html,
      dedupeKey: `onboarded:${candidate._id}`,
    });
  }

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    actorRole: "candidate",
    action: "CANDIDATE_ONBOARDING_CLAIMED",
    targetType: "Candidate",
    targetId: String(application.candidateId),
    metadata: { reference: application.reference },
  });

  return apiSuccess({
    activated: true,
    candidateSlug: candidate?.slug,
  });
}
