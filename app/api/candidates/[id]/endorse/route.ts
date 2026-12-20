import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { isMongoConfigured } from "@/lib/db/mongoose";
import { endorseCandidate } from "@/services/endorsementService";
import { emitCandidateUpdate } from "@/lib/events/candidateBus";
import {
  apiError,
  apiSuccess,
  checkRateLimit,
  getClientIp,
} from "@/lib/utils/security";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Authentication required to endorse a candidate", 401);
  }
  if (!isMongoConfigured()) {
    return apiError("Database connection is not configured", 503);
  }

  const rl = checkRateLimit(
    `endorse:${user.id}:${getClientIp(req.headers)}`,
    20,
    60_000
  );
  if (!rl.allowed) {
    return apiError("Too many endorsement requests. Please wait a moment.", 429);
  }

  const { id } = await context.params;

  try {
    const result = await endorseCandidate(user.id, id);
    emitCandidateUpdate({ candidateId: id, reason: "endorsement" });
    return apiSuccess(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "UNKNOWN";
    if (msg === "INVALID_ID") return apiError("Invalid candidate ID", 400);
    if (msg === "CANDIDATE_NOT_FOUND") return apiError("Candidate not found", 404);
    if (msg === "ENDORSEMENT_RESTRICTED") {
      return apiError(
        "Your endorsement privileges are currently restricted by an administrator.",
        403
      );
    }
    return apiError("Could not record endorsement", 500);
  }
}
