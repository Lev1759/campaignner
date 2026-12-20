import { NextRequest } from "next/server";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CandidateApplication } from "@/models";
import { apiError, apiSuccess, checkRateLimit, getClientIp } from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  const rl = checkRateLimit(`app-status:${getClientIp(req.headers)}`, 20, 60_000);
  if (!rl.allowed) {
    return apiError("Too many status lookups. Please wait a moment.", 429);
  }

  const { searchParams } = new URL(req.url);
  const reference = searchParams.get("ref")?.trim().toUpperCase();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!reference || !email) {
    return apiError("Both application reference and email are required", 400);
  }

  if (!isMongoConfigured()) {
    return apiError("Database not configured", 503);
  }

  await connectToDatabase();

  const application = await CandidateApplication.findOne({
    reference,
    email,
  })
    .select("reference applicantName position state partyName electionCycle status reviewedAt createdAt")
    .lean();

  if (!application) {
    return apiError("No matching candidate application found", 404);
  }

  return apiSuccess({
    reference: application.reference,
    applicantName: application.applicantName,
    position: application.position,
    state: application.state,
    partyName: application.partyName,
    electionCycle: application.electionCycle,
    status: application.status,
    submittedAt: application.createdAt.toISOString(),
    reviewedAt: application.reviewedAt ? application.reviewedAt.toISOString() : null,
  });
}
