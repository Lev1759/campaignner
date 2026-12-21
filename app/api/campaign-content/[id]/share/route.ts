import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CampaignContent, Share } from "@/models";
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
    return apiError("Invalid content ID", 400);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = shareEventSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError("Invalid share payload", 400);
  }

  const rl = checkRateLimit(`share-content:${getClientIp(req.headers)}`, 40, 60_000);
  if (!rl.allowed) {
    return apiError("Too many share events recorded", 429);
  }

  if (!isMongoConfigured()) {
    return apiSuccess({ recorded: false });
  }

  await connectToDatabase();
  const content = await CampaignContent.findOne({ _id: id, status: "published" });
  if (!content) {
    return apiError("Campaign content not found", 404);
  }

  const user = await getCurrentUser();

  await Promise.all([
    Share.create({
      userId: user?.id || null,
      candidateId: content.candidateId,
      contentId: content._id,
      destination: parsed.data.destination,
      shareType: "campaign_content",
      referralCode: user?.referralCode || parsed.data.referralCode || null,
    }),
    CampaignContent.updateOne({ _id: content._id }, { $inc: { shareCount: 1 } }),
  ]);

  emitCandidateUpdate({
    candidateId: String(content.candidateId),
    reason: "share",
  });

  return apiSuccess({ recorded: true });
}
