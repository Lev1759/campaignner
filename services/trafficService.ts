import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import {
  AuditLog,
  Candidate,
  CandidateApplication,
  Endorsement,
  Referral,
  Share,
  TrafficEvent,
  User,
} from "@/models";

export interface TrafficSummaryPayload {
  generatedAt: string;
  range: {
    key: string;
    start: string;
    end: string;
    bucketUnit: "minute" | "hour" | "day";
  };
  totals: {
    pageViews: number;
    uniqueVisitors: number;
    activeVisitorsNow: number;
    viewsLastHour: number;
    avgPagesPerVisitor: number;
  };
  timeline: Array<{ label: string; views: number; visitors: number }>;
  topPages: Array<{ path: string; views: number; uniqueVisitors: number }>;
  topCandidates: Array<{ slug: string; views: number }>;
  referrers: Array<{ source: string; views: number }>;
  devices: Array<{ device: string; count: number; percentage: number }>;
  browsers: Array<{ browser: string; count: number }>;
  recentEvents: Array<{
    id: string;
    path: string;
    referrerHost: string;
    deviceType: string;
    browser: string;
    country: string | null;
    createdAt: string;
  }>;
}

export interface AdminOverviewSnapshot {
  generatedAt: string;
  metrics: {
    totalUsers: number;
    approvedCandidates: number;
    activeEndorsements: number;
    recordedShares: number;
    recommendationVisits: number;
    pendingApplications: number;
    totalPageViews24h: number;
    uniqueVisitors24h: number;
    activeVisitorsNow: number;
  };
  recentAuditLogs: Array<{
    id: string;
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    timestamp: string;
  }>;
  traffic24h: TrafficSummaryPayload;
}

export function resolveTrafficRange(
  rawRange?: string | null,
  startParam?: string | null,
  endParam?: string | null
): {
  key: string;
  start: Date;
  end: Date;
  bucketUnit: "minute" | "hour" | "day";
} {
  const now = new Date();
  let end = now;
  if (endParam) {
    const parsedEnd = new Date(endParam);
    if (!Number.isNaN(parsedEnd.getTime())) {
      end = parsedEnd;
    }
  }

  let key = (rawRange || "24h").toLowerCase();
  let start: Date;
  let bucketUnit: "minute" | "hour" | "day" = "hour";

  switch (key) {
    case "1h":
      start = new Date(end.getTime() - 60 * 60 * 1000);
      bucketUnit = "minute";
      break;
    case "today":
      start = new Date(end);
      start.setHours(0, 0, 0, 0);
      bucketUnit = "hour";
      break;
    case "7d":
      start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
      bucketUnit = "day";
      break;
    case "30d":
      start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
      bucketUnit = "day";
      break;
    case "90d":
      start = new Date(end.getTime() - 90 * 24 * 60 * 60 * 1000);
      bucketUnit = "day";
      break;
    case "year":
      start = new Date(end.getFullYear(), 0, 1);
      bucketUnit = "day";
      break;
    case "custom": {
      const parsedStart = startParam ? new Date(startParam) : null;
      if (parsedStart && !Number.isNaN(parsedStart.getTime()) && parsedStart < end) {
        start = parsedStart;
        const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        bucketUnit = diffHours <= 2 ? "minute" : diffHours <= 48 ? "hour" : "day";
      } else {
        key = "30d";
        start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
        bucketUnit = "day";
      }
      break;
    }
    case "24h":
    default:
      key = "24h";
      start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
      bucketUnit = "hour";
      break;
  }

  return { key, start, end, bucketUnit };
}

function formatBucketLabel(
  date: Date,
  bucketUnit: "minute" | "hour" | "day"
): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  if (bucketUnit === "minute") {
    return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
  }
  if (bucketUnit === "hour") {
    return `${pad(date.getUTCHours())}:00`;
  }
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate()
  )}`;
}

function buildDateFormatForMongo(bucketUnit: "minute" | "hour" | "day"): string {
  if (bucketUnit === "minute") return "%H:%M";
  if (bucketUnit === "hour") return "%H:00";
  return "%Y-%m-%d";
}

function buildEmptyTrafficPayload(
  key: string,
  start: Date,
  end: Date,
  bucketUnit: "minute" | "hour" | "day"
): TrafficSummaryPayload {
  return {
    generatedAt: new Date().toISOString(),
    range: {
      key,
      start: start.toISOString(),
      end: end.toISOString(),
      bucketUnit,
    },
    totals: {
      pageViews: 0,
      uniqueVisitors: 0,
      activeVisitorsNow: 0,
      viewsLastHour: 0,
      avgPagesPerVisitor: 0,
    },
    timeline: [],
    topPages: [],
    topCandidates: [],
    referrers: [],
    devices: [],
    browsers: [],
    recentEvents: [],
  };
}

export async function getTrafficAnalytics(
  rawRange?: string | null,
  startParam?: string | null,
  endParam?: string | null
): Promise<TrafficSummaryPayload> {
  const { key, start, end, bucketUnit } = resolveTrafficRange(
    rawRange,
    startParam,
    endParam
  );

  if (!isMongoConfigured()) {
    return buildEmptyTrafficPayload(key, start, end, bucketUnit);
  }

  const conn = await connectToDatabase();
  if (!conn) {
    return buildEmptyTrafficPayload(key, start, end, bucketUnit);
  }

  const now = new Date();
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const rangeMatch = { createdAt: { $gte: start, $lte: end } };
  const dateFormat = buildDateFormatForMongo(bucketUnit);

  const [
    pageViews,
    uniqueSessions,
    activeSessions,
    viewsLastHour,
    timelineAgg,
    topPagesAgg,
    topCandidatesAgg,
    referrersAgg,
    devicesAgg,
    browsersAgg,
    recentDocs,
  ] = await Promise.all([
    TrafficEvent.countDocuments(rangeMatch),
    TrafficEvent.distinct("sessionId", rangeMatch),
    TrafficEvent.distinct("sessionId", { createdAt: { $gte: fiveMinutesAgo } }),
    TrafficEvent.countDocuments({ createdAt: { $gte: oneHourAgo } }),
    TrafficEvent.aggregate([
      { $match: rangeMatch },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
          views: { $sum: 1 },
          visitors: { $addToSet: "$sessionId" },
        },
      },
      {
        $project: {
          _id: 1,
          views: 1,
          visitors: { $size: "$visitors" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    TrafficEvent.aggregate([
      { $match: rangeMatch },
      {
        $group: {
          _id: "$path",
          views: { $sum: 1 },
          visitors: { $addToSet: "$sessionId" },
        },
      },
      {
        $project: {
          _id: 1,
          views: 1,
          uniqueVisitors: { $size: "$visitors" },
        },
      },
      { $sort: { views: -1 } },
      { $limit: 10 },
    ]),
    TrafficEvent.aggregate([
      { $match: { ...rangeMatch, candidateSlug: { $ne: null } } },
      { $group: { _id: "$candidateSlug", views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 8 },
    ]),
    TrafficEvent.aggregate([
      { $match: rangeMatch },
      { $group: { _id: "$referrerHost", views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 8 },
    ]),
    TrafficEvent.aggregate([
      { $match: rangeMatch },
      { $group: { _id: "$deviceType", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    TrafficEvent.aggregate([
      { $match: rangeMatch },
      { $group: { _id: "$browser", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    TrafficEvent.find({})
      .sort({ createdAt: -1 })
      .limit(20)
      .select("path referrerHost deviceType browser country createdAt")
      .lean(),
  ]);

  const timelineMap = new Map<string, { views: number; visitors: number }>();
  for (const row of timelineAgg) {
    timelineMap.set(String(row._id), {
      views: Number(row.views || 0),
      visitors: Number(row.visitors || 0),
    });
  }

  const timeline: Array<{ label: string; views: number; visitors: number }> = [];
  if (bucketUnit === "minute") {
    if (timelineAgg.length > 0) {
      for (const row of timelineAgg) {
        timeline.push({
          label: String(row._id),
          views: Number(row.views || 0),
          visitors: Number(row.visitors || 0),
        });
      }
    } else {
      const stepMs = 5 * 60 * 1000;
      for (let t = start.getTime(); t <= end.getTime(); t += stepMs) {
        timeline.push({
          label: formatBucketLabel(new Date(t), "minute"),
          views: 0,
          visitors: 0,
        });
      }
    }
  } else if (bucketUnit === "hour") {
    const cursor = new Date(start);
    cursor.setUTCMinutes(0, 0, 0);
    const maxBuckets = 48;
    let count = 0;
    while (cursor <= end && count < maxBuckets) {
      const label = formatBucketLabel(cursor, "hour");
      const entry = timelineMap.get(label);
      timeline.push({
        label,
        views: entry?.views ?? 0,
        visitors: entry?.visitors ?? 0,
      });
      cursor.setUTCHours(cursor.getUTCHours() + 1);
      count += 1;
    }
  } else {
    const cursor = new Date(start);
    cursor.setUTCHours(0, 0, 0, 0);
    const maxBuckets = 95;
    let count = 0;
    while (cursor <= end && count < maxBuckets) {
      const label = formatBucketLabel(cursor, "day");
      const entry = timelineMap.get(label);
      timeline.push({
        label,
        views: entry?.views ?? 0,
        visitors: entry?.visitors ?? 0,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      count += 1;
    }
  }

  const uniqueCount = uniqueSessions.length;
  const totalDeviceCount = devicesAgg.reduce(
    (sum, d) => sum + Number(d.count || 0),
    0
  );

  return {
    generatedAt: now.toISOString(),
    range: {
      key,
      start: start.toISOString(),
      end: end.toISOString(),
      bucketUnit,
    },
    totals: {
      pageViews,
      uniqueVisitors: uniqueCount,
      activeVisitorsNow: activeSessions.length,
      viewsLastHour,
      avgPagesPerVisitor:
        uniqueCount > 0 ? Number((pageViews / uniqueCount).toFixed(1)) : 0,
    },
    timeline,
    topPages: topPagesAgg.map((r) => ({
      path: String(r._id),
      views: Number(r.views || 0),
      uniqueVisitors: Number(r.uniqueVisitors || 0),
    })),
    topCandidates: topCandidatesAgg.map((r) => ({
      slug: String(r._id),
      views: Number(r.views || 0),
    })),
    referrers: referrersAgg.map((r) => ({
      source: String(r._id || "direct"),
      views: Number(r.views || 0),
    })),
    devices: devicesAgg.map((r) => {
      const count = Number(r.count || 0);
      return {
        device: String(r._id || "desktop"),
        count,
        percentage:
          totalDeviceCount > 0
            ? Number(((count / totalDeviceCount) * 100).toFixed(1))
            : 0,
      };
    }),
    browsers: browsersAgg.map((r) => ({
      browser: String(r._id || "Other"),
      count: Number(r.count || 0),
    })),
    recentEvents: recentDocs.map((doc) => ({
      id: String(doc._id),
      path: doc.path,
      referrerHost: doc.referrerHost,
      deviceType: doc.deviceType,
      browser: doc.browser,
      country: doc.country ?? null,
      createdAt: doc.createdAt.toISOString(),
    })),
  };
}

export async function getAdminOverviewSnapshot(): Promise<AdminOverviewSnapshot> {
  const now = new Date();
  const emptyTraffic = buildEmptyTrafficPayload(
    "24h",
    new Date(now.getTime() - 24 * 60 * 60 * 1000),
    now,
    "hour"
  );

  if (!isMongoConfigured()) {
    return {
      generatedAt: now.toISOString(),
      metrics: {
        totalUsers: 0,
        approvedCandidates: 0,
        activeEndorsements: 0,
        recordedShares: 0,
        recommendationVisits: 0,
        pendingApplications: 0,
        totalPageViews24h: 0,
        uniqueVisitors24h: 0,
        activeVisitorsNow: 0,
      },
      recentAuditLogs: [],
      traffic24h: emptyTraffic,
    };
  }

  const conn = await connectToDatabase();
  if (!conn) {
    return {
      generatedAt: now.toISOString(),
      metrics: {
        totalUsers: 0,
        approvedCandidates: 0,
        activeEndorsements: 0,
        recordedShares: 0,
        recommendationVisits: 0,
        pendingApplications: 0,
        totalPageViews24h: 0,
        uniqueVisitors24h: 0,
        activeVisitorsNow: 0,
      },
      recentAuditLogs: [],
      traffic24h: emptyTraffic,
    };
  }

  const [
    totalUsers,
    approvedCandidates,
    activeEndorsements,
    recordedShares,
    recommendationVisits,
    pendingApplications,
    logs,
    traffic24h,
  ] = await Promise.all([
    User.countDocuments({ deletedAt: null }),
    Candidate.countDocuments({ status: "approved" }),
    Endorsement.countDocuments({ status: "active" }),
    Share.countDocuments({}),
    Referral.countDocuments({}),
    CandidateApplication.countDocuments({
      status: {
        $in: ["pending", "under_review", "additional_information_required"],
      },
    }),
    AuditLog.find({}).sort({ timestamp: -1 }).limit(10).lean(),
    getTrafficAnalytics("24h"),
  ]);

  return {
    generatedAt: new Date().toISOString(),
    metrics: {
      totalUsers,
      approvedCandidates,
      activeEndorsements,
      recordedShares,
      recommendationVisits,
      pendingApplications,
      totalPageViews24h: traffic24h.totals.pageViews,
      uniqueVisitors24h: traffic24h.totals.uniqueVisitors,
      activeVisitorsNow: traffic24h.totals.activeVisitorsNow,
    },
    recentAuditLogs: logs.map((l) => ({
      id: String(l._id),
      actorEmail: l.actorEmail,
      actorRole: l.actorRole,
      action: l.action,
      targetType: l.targetType,
      targetId: l.targetId,
      timestamp: l.timestamp.toISOString(),
    })),
    traffic24h,
  };
}
