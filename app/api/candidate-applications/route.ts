import crypto from "crypto";
import { NextRequest } from "next/server";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CandidateApplication, Party } from "@/models";
import { candidateApplicationSchema } from "@/lib/validation/schemas";
import { getPlatformSettings } from "@/services/settingsService";
import { sendTransactionalEmail } from "@/lib/email/resend";
import {
  buildAdminNewApplicationEmail,
  buildCandidateApplicationReceivedEmail,
} from "@/lib/email/templates";
import {
  apiError,
  apiSuccess,
  checkRateLimit,
  getClientIp,
  isValidObjectId,
  sanitizeMongoInput,
} from "@/lib/utils/security";
import { normalizeOptionalHttpUrl } from "@/lib/utils/url";

function generateApplicationReference(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `CMP-${year}-${suffix}`;
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`apply:${getClientIp(req.headers)}`, 5, 300_000);
  if (!rl.allowed) {
    return apiError(
      "Too many enrolment submissions from this network. Please try again later.",
      429
    );
  }

  const rawBody = await req.json().catch(() => null);
  const sanitized = sanitizeMongoInput(rawBody);
  const normalizedBody =
    sanitized && typeof sanitized === "object"
      ? {
          ...(sanitized as Record<string, unknown>),
          website:
            typeof (sanitized as Record<string, unknown>).website === "string"
              ? normalizeOptionalHttpUrl(
                  (sanitized as Record<string, unknown>).website as string
                )
              : "",
        }
      : sanitized;

  const parsed = candidateApplicationSchema.safeParse(normalizedBody);
  if (!parsed.success) {
    return apiError(
      "Please check the highlighted form fields.",
      400,
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  if (!isMongoConfigured()) {
    return apiError(
      "Database connection is not configured yet. Set MONGODB_URI to store candidate applications.",
      503
    );
  }

  await connectToDatabase();

  const data = parsed.data;

  // Duplicate active application check
  const existingActive = await CandidateApplication.findOne({
    email: data.email.toLowerCase(),
    electionCycle: data.electionCycle,
    status: { $in: ["pending", "under_review", "additional_information_required"] },
  }).lean();

  if (existingActive) {
    return apiError(
      `An active application (${existingActive.reference}) already exists for this email and election cycle.`,
      409
    );
  }

  let resolvedPartyId = null;
  if (data.partyId && isValidObjectId(data.partyId)) {
    resolvedPartyId = data.partyId;
  } else {
    const partyDoc = await Party.findOne({
      $or: [
        { abbreviation: data.partyName.toUpperCase() },
        { name: data.partyName },
      ],
    }).lean();
    if (partyDoc) {
      resolvedPartyId = partyDoc._id;
    }
  }

  let reference = generateApplicationReference();
  for (let i = 0; i < 5; i++) {
    const dup = await CandidateApplication.exists({ reference });
    if (!dup) break;
    reference = generateApplicationReference();
  }

  const created = await CandidateApplication.create({
    reference,
    applicantName: data.applicantName,
    email: data.email.toLowerCase(),
    phone: data.phone,
    partyId: resolvedPartyId,
    partyName: data.partyName,
    position: data.position,
    state: data.state,
    constituency: data.constituency,
    electionCycle: data.electionCycle,
    website: data.website || undefined,
    introduction: data.introduction,
    additionalInformation: data.additionalInformation || undefined,
    supportingDocuments: data.supportingDocuments,
    consent: data.consent,
    status: "pending",
  });

  const settings = await getPlatformSettings();

  const applicantMail = buildCandidateApplicationReceivedEmail(
    created.applicantName,
    created.reference,
    created.position,
    created.state
  );
  const adminMail = buildAdminNewApplicationEmail(
    created.reference,
    created.applicantName,
    created.partyName,
    created.position,
    created.state
  );

  await Promise.all([
    sendTransactionalEmail({
      to: created.email,
      subject: applicantMail.subject,
      html: applicantMail.html,
      dedupeKey: `app-received:${created.reference}`,
    }),
    sendTransactionalEmail({
      to: settings.candidateEnrolmentEmail,
      subject: adminMail.subject,
      html: adminMail.html,
      dedupeKey: `admin-new-app:${created.reference}`,
    }),
  ]);

  return apiSuccess(
    {
      reference: created.reference,
      status: created.status,
      submittedAt: created.createdAt.toISOString(),
    },
    201
  );
}
