import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate } from "@/models";
import { getPublicCandidateBySlug } from "@/services/candidateService";
import { apiError, apiSuccess, isValidObjectId } from "@/lib/utils/security";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isMongoConfigured()) {
    return apiError("Candidate not found", 404);
  }

  const user = await getCurrentUser();
  let slug = id;

  if (isValidObjectId(id)) {
    await connectToDatabase();
    const doc = await Candidate.findById(id).select("slug").lean();
    if (!doc) return apiError("Candidate not found", 404);
    slug = doc.slug;
  }

  const result = await getPublicCandidateBySlug(slug, user?.id);
  if (!result) {
    return apiError("Candidate not found", 404);
  }

  return apiSuccess(result);
}
