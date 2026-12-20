import { requireCandidateAccess } from "@/lib/auth/session";
import { CampaignContent, Endorsement, Referral, Share } from "@/models";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function GET() {
  try {
    const { candidate } = await requireCandidateAccess();
    if (!candidate) {
      return apiError("No candidate profile assigned to this account", 404);
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      activeEndorsements,
      endorsementTrendAgg,
      totalShares,
      sharePlatformAgg,
      referralVisits,
      attributedRegistrations,
      contentItems,
    ] = await Promise.all([
      Endorsement.countDocuments({ candidateId: candidate._id, status: "active" }),
      Endorsement.aggregate([
        {
          $match: {
            candidateId: candidate._id,
            status: "active",
            endorsedAt: { $gte: thirtyDaysAgo },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$endorsedAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Share.countDocuments({ candidateId: candidate._id }),
      Share.aggregate([
        { $match: { candidateId: candidate._id } },
        { $group: { _id: "$destination", count: { $sum: 1 } } },
      ]),
      Referral.countDocuments({ candidateId: candidate._id }),
      Referral.countDocuments({
        candidateId: candidate._id,
        registrationStatus: "registered",
      }),
      CampaignContent.find({ candidateId: candidate._id })
        .select("title contentType status shareCount publishedAt createdAt")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return apiSuccess({
      candidate: {
        id: String(candidate._id),
        fullName: candidate.fullName,
        slug: candidate.slug,
        verification: candidate.verification,
        status: candidate.status,
      },
      summary: {
        totalEndorsements: candidate.endorsementCount,
        uniqueActiveEndorsers: activeEndorsements,
        recordedShares: totalShares,
        recommendationVisits: referralVisits,
        attributedRegistrations,
        publishedContentCount: contentItems.filter((c) => c.status === "published")
          .length,
      },
      endorsementTrends: endorsementTrendAgg.map((row) => ({
        date: row._id,
        endorsements: row.count,
      })),
      shareBreakdown: sharePlatformAgg.map((row) => ({
        platform: row._id,
        shares: row.count,
      })),
      contentPerformance: contentItems.map((c) => ({
        id: String(c._id),
        title: c.title,
        contentType: c.contentType,
        status: c.status,
        shareCount: c.shareCount,
        publishedAt: c.publishedAt ? new Date(c.publishedAt).toISOString() : null,
      })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    if (msg === "FORBIDDEN") return apiError("Candidate access required", 403);
    return apiError("Failed to load candidate analytics", 500);
  }
}
