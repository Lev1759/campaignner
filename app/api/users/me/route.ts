import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, Endorsement, User } from "@/models";
import { recordAuditLog } from "@/services/auditService";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { buildAccountSecurityNotificationEmail } from "@/lib/email/templates";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Authentication required", 401);
  }
  return apiSuccess(user);
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Authentication required", 401);
  }
  if (!isMongoConfigured()) {
    return apiError("Database not configured", 503);
  }

  await connectToDatabase();

  // Withdraw any active endorsements and decrement candidate counters atomically
  const activeEndorsements = await Endorsement.find({
    userId: user.id,
    status: "active",
  }).lean();

  if (activeEndorsements.length > 0) {
    const candidateIds = activeEndorsements.map((e) => e.candidateId);
    await Endorsement.updateMany(
      { userId: user.id, status: "active" },
      { $set: { status: "withdrawn", withdrawnAt: new Date() } }
    );
    await Candidate.updateMany(
      { _id: { $in: candidateIds }, endorsementCount: { $gt: 0 } },
      { $inc: { endorsementCount: -1 } }
    );
  }

  const securityEmail = buildAccountSecurityNotificationEmail(
    user.name,
    "Your Campaignner account deletion and anonymization request has been processed."
  );
  await sendTransactionalEmail({
    to: user.email,
    subject: securityEmail.subject,
    html: securityEmail.html,
    dedupeKey: `delete:${user.id}`,
  });

  // Anonymize PII while preserving aggregate integrity
  await User.findByIdAndUpdate(user.id, {
    $set: {
      name: "Deleted Citizen",
      email: `deleted-${user.id}@anonymized.campaignner.local`,
      avatar: undefined,
      status: "suspended",
      deletionRequestedAt: new Date(),
      deletedAt: new Date(),
    },
  });

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    actorRole: user.role,
    action: "USER_ACCOUNT_DELETED",
    targetType: "User",
    targetId: user.id,
  });

  return apiSuccess({ deleted: true });
}
