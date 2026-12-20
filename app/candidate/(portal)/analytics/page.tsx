import { requireCandidateAccess } from "@/lib/auth/session";
import { CampaignContent, Endorsement, Referral, Share } from "@/models";
import { CandidateAnalyticsClient } from "@/components/candidate-portal/CandidateAnalyticsClient";

export const dynamic = "force-dynamic";

function getDaysAgoDate(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

export default async function CandidateAnalyticsPage() {
  let candidate = null;
  try {
    const access = await requireCandidateAccess();
    candidate = access.candidate;
  } catch {
    candidate = null;
  }

  if (!candidate) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
        No candidate profile is assigned to this account.
      </div>
    );
  }

  const thirtyDaysAgo = getDaysAgoDate(30);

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
    Endorsement.aggregate<{ _id: string; count: number }>([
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
    Share.aggregate<{ _id: string; count: number }>([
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Campaign Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Aggregate endorsement trends, share distribution, and peer-to-peer
          reach for your campaign.
        </p>
      </div>

      <CandidateAnalyticsClient
        summary={{
          totalEndorsements: candidate.endorsementCount,
          uniqueActiveEndorsers: activeEndorsements,
          recordedShares: totalShares,
          recommendationVisits: referralVisits,
          attributedRegistrations,
          publishedContentCount: contentItems.filter(
            (c) => c.status === "published"
          ).length,
        }}
        endorsementTrends={endorsementTrendAgg.map((r) => ({
          date: r._id,
          endorsements: r.count,
        }))}
        shareBreakdown={sharePlatformAgg.map((r) => ({
          platform: r._id,
          shares: r.count,
        }))}
        contentPerformance={contentItems.map((c) => ({
          id: String(c._id),
          title: c.title,
          contentType: c.contentType,
          status: c.status,
          shareCount: c.shareCount,
          publishedAt: c.publishedAt ? c.publishedAt.toISOString() : null,
        }))}
      />
    </div>
  );
}
