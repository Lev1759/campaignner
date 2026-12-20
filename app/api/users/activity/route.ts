import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Endorsement, Share } from "@/models";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Authentication required", 401);
  }

  if (!isMongoConfigured()) {
    return apiSuccess({ endorsements: [], shares: [] });
  }

  await connectToDatabase();
  const uId = new mongoose.Types.ObjectId(user.id);

  const [endorsements, shares] = await Promise.all([
    Endorsement.find({ userId: uId })
      .populate({
        path: "candidateId",
        select: "fullName slug image position state constituency partyId verification status",
        populate: { path: "partyId", select: "name abbreviation" },
      })
      .sort({ updatedAt: -1 })
      .lean(),
    Share.find({ userId: uId })
      .populate("candidateId", "fullName slug")
      .populate("contentId", "title contentType")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
  ]);

  return apiSuccess({
    endorsements: endorsements.map((e) => ({
      id: String(e._id),
      status: e.status,
      endorsedAt: e.endorsedAt?.toISOString(),
      withdrawnAt: e.withdrawnAt ? e.withdrawnAt.toISOString() : null,
      candidate: e.candidateId,
    })),
    shares: shares.map((s) => ({
      id: String(s._id),
      destination: s.destination,
      shareType: s.shareType,
      createdAt: s.createdAt.toISOString(),
      candidate: s.candidateId,
      content: s.contentId,
    })),
  });
}
