import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CandidateApplication } from "@/models";
import { apiError, apiSuccess, escapeRegex } from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) {
    return apiSuccess({ applications: [] });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status");

  const query: Record<string, unknown> = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    query.$or = [{ applicantName: rx }, { email: rx }, { reference: rx }];
  }
  if (status && status !== "all") {
    query.status = status;
  }

  await connectToDatabase();
  const apps = await CandidateApplication.find(query)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return apiSuccess({
    applications: apps.map((a) => ({
      id: String(a._id),
      reference: a.reference,
      applicantName: a.applicantName,
      email: a.email,
      phone: a.phone,
      partyName: a.partyName,
      position: a.position,
      state: a.state,
      constituency: a.constituency,
      electionCycle: a.electionCycle,
      website: a.website,
      introduction: a.introduction,
      additionalInformation: a.additionalInformation,
      supportingDocuments: a.supportingDocuments || [],
      status: a.status,
      adminNotes: a.adminNotes || "",
      reviewedAt: a.reviewedAt ? a.reviewedAt.toISOString() : null,
      candidateId: a.candidateId ? String(a.candidateId) : null,
      createdAt: a.createdAt.toISOString(),
    })),
  });
}
