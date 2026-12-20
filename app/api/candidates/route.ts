import { NextRequest } from "next/server";
import { searchPublicCandidates } from "@/services/candidateService";
import { apiSuccess } from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const result = await searchPublicCandidates({
    q: searchParams.get("q") || undefined,
    party: searchParams.get("party") || undefined,
    state: searchParams.get("state") || undefined,
    constituency: searchParams.get("constituency") || undefined,
    position: searchParams.get("position") || undefined,
    electionCycle: searchParams.get("electionCycle") || undefined,
    verification: searchParams.get("verification") || undefined,
    page: Number(searchParams.get("page") || 1),
    limit: Number(searchParams.get("limit") || 12),
  });

  return apiSuccess(result);
}
