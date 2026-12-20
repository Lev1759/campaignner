import { getFeaturedCandidates } from "@/services/candidateService";
import { apiSuccess } from "@/lib/utils/security";

export async function GET() {
  const featured = await getFeaturedCandidates(6);
  return apiSuccess({ candidates: featured });
}
