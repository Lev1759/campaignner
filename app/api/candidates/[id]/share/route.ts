import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, Share } from "@/models";
import { shareEventSchema } from "@/lib/validation/schemas";
import { emitCandidateUpdate } from "@/lib/events/candidateBus";
import {
  apiError,
  apiSuccess,
  checkRateLimit,
  getClientIp,
  isValidObjectId,
  sanitizeMongoInput,
} from "@/lib/utils/security";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return apiError("Invalid candidate ID", 400);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = shareEventSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError("Invalid share payload", 400);
  }

  const rl = checkRateLimit(`share:${getClientIp(req.headers)}`, 40, 60_000);
  if (!rl.allowed) {
    return apiError("Too many share events recorded", 429);
  }

  if (!isMongoConfigured()) {
    return apiSuccess({ recorded: false, reason: "Database not configured" });
  }

  await connectToDatabase();
  const candidate = await Candidate.findOne({ _id: id, status: "approved" });
  if (!candidate) {
    return apiError("Candidate not found", 404);
  }

  const user = await getCurrentUser();
  const referralCode = user?.referralCode || parsed.data.referralCode || null;

  await Promise.all([
    Share.create({
      userId: user?.id || null,
      candidateId: candidate._id,
      contentId: null,
      destination: parsed.data.destination,
      shareType: "candidate_profile",
      referralCode,
    }),
    Candidate.updateOne({ _id: candidate._id }, { $inc: { shareCount: 1 } }),
  ]);

  emitCandidateUpdate({ candidateId: String(candidate._id), reason: "share" });

  return apiSuccess({
    recorded: true,
    disclosure:
      "Share initiation recorded. This confirms a share action was started and does not verify external delivery or viewing.",
  });
}
