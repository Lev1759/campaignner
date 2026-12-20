import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import {
  CandidateApplication,
  Endorsement,
  Referral,
  Share,
  User,
} from "@/models";
import { apiError, apiSuccess } from "@/lib/utils/security";

function resolveDateRange(range: string, startParam?: string | null, endParam?: string | null) {
  const now = new Date();
  const end = endParam ? new Date(endParam) : now;
  let start: Date;

  switch (range) {
    case "today": {
      start = new Date(now);
      start.setHours(0, 0, 0, 0);
      break;
    }
    case "7d":
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case "90d":
      start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    case "year":
      start = new Date(now.getFullYear(), 0, 1);
      break;
    case "custom": {
      start = startParam
        ? new Date(startParam)
        : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    }
    case "30d":
    default:
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
  }

  return { start, end };
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "30d";
  const { start, end } = resolveDateRange(
    range,
    searchParams.get("start"),
    searchParams.get("end")
  );

  if (!isMongoConfigured()) {
    return apiSuccess({
      range: { start: start.toISOString(), end: end.toISOString() },
      users: { totalActive: 0, daily: [], weekly: [], monthly: [] },
      applications: {
        received: 0,
        approved: 0,
        rejected: 0,
        pending: 0,
        additionalInfoRequired: 0,
      },
      endorsements: { totalActive: 0, uniqueEndorsers: 0, daily: [], monthly: [] },
      sharing: { totalShares: 0, byPlatform: [], profileShares: 0, contentShares: 0 },
      recommendations: { visits: 0, attributedRegistrations: 0, conversionRate: 0 },
    });
  }

  await connectToDatabase();

  const dateFilter = { $gte: start, $lte: end };

  const [
    activeUsers,
    dailyUsers,
    weeklyUsers,
    monthlyUsers,
    appCounts,
    totalActiveEndorsements,
    uniqueEndorsersAgg,
    dailyEndorsements,
    monthlyEndorsements,
    sharesTotal,
    sharesByPlatform,
    sharesByType,
    referralVisits,
    referralConversions,
  ] = await Promise.all([
    User.countDocuments({ status: "active", deletedAt: null }),
    User.aggregate([
      { $match: { createdAt: dateFilter, deletedAt: null } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    User.aggregate([
      { $match: { createdAt: dateFilter, deletedAt: null } },
      { $group: { _id: { $dateToString: { format: "%Y-W%V", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    User.aggregate([
      { $match: { createdAt: dateFilter, deletedAt: null } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    CandidateApplication.aggregate([
      { $match: { createdAt: dateFilter } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Endorsement.countDocuments({ status: "active", endorsedAt: dateFilter }),
    Endorsement.distinct("userId", { status: "active", endorsedAt: dateFilter }),
    Endorsement.aggregate([
      { $match: { status: "active", endorsedAt: dateFilter } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$endorsedAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Endorsement.aggregate([
      { $match: { status: "active", endorsedAt: dateFilter } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$endorsedAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Share.countDocuments({ createdAt: dateFilter }),
    Share.aggregate([
      { $match: { createdAt: dateFilter } },
      { $group: { _id: "$destination", count: { $sum: 1 } } },
    ]),
    Share.aggregate([
      { $match: { createdAt: dateFilter } },
      { $group: { _id: "$shareType", count: { $sum: 1 } } },
    ]),
    Referral.countDocuments({ firstVisitAt: dateFilter }),
    Referral.countDocuments({
      firstVisitAt: dateFilter,
      registrationStatus: "registered",
    }),
  ]);

  const appMap = new Map<string, number>(
    appCounts.map((a) => [String(a._id), Number(a.count)])
  );
  const receivedApps = Array.from(appMap.values()).reduce((s, v) => s + v, 0);

  const typeMap = new Map<string, number>(
    sharesByType.map((t) => [String(t._id), Number(t.count)])
  );

  const conversionRate =
    referralVisits > 0
      ? Number(((referralConversions / referralVisits) * 100).toFixed(1))
      : 0;

  return apiSuccess({
    range: { start: start.toISOString(), end: end.toISOString() },
    users: {
      totalActive: activeUsers,
      daily: dailyUsers.map((r) => ({ date: r._id, count: r.count })),
      weekly: weeklyUsers.map((r) => ({ week: r._id, count: r.count })),
      monthly: monthlyUsers.map((r) => ({ month: r._id, count: r.count })),
    },
    applications: {
      received: receivedApps,
      approved: appMap.get("approved") ?? 0,
      rejected: appMap.get("rejected") ?? 0,
      pending: (appMap.get("pending") ?? 0) + (appMap.get("under_review") ?? 0),
      additionalInfoRequired: appMap.get("additional_information_required") ?? 0,
    },
    endorsements: {
      totalActive: totalActiveEndorsements,
      uniqueEndorsers: uniqueEndorsersAgg.length,
      daily: dailyEndorsements.map((r) => ({ date: r._id, count: r.count })),
      monthly: monthlyEndorsements.map((r) => ({ month: r._id, count: r.count })),
    },
    sharing: {
      totalShares: sharesTotal,
      byPlatform: sharesByPlatform.map((r) => ({
        platform: r._id,
        count: r.count,
      })),
      profileShares: typeMap.get("candidate_profile") ?? 0,
      contentShares: typeMap.get("campaign_content") ?? 0,
    },
    recommendations: {
      visits: referralVisits,
      attributedRegistrations: referralConversions,
      conversionRate,
    },
  });
}
