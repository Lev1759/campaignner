import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CampaignContent } from "@/models";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function GET() {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) return apiSuccess({ items: [] });

  await connectToDatabase();
  const items = await CampaignContent.find({})
    .populate("candidateId", "fullName slug publishingSuspended")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return apiSuccess({
    items: items.map((c) => ({
      id: String(c._id),
      title: c.title,
      caption: c.caption || "",
      contentType: c.contentType,
      mediaUrl: c.mediaUrl,
      status: c.status,
      shareCount: c.shareCount,
      candidate: c.candidateId,
      publishedAt: c.publishedAt ? new Date(c.publishedAt).toISOString() : null,
      createdAt: new Date(c.createdAt).toISOString(),
    })),
  });
}
