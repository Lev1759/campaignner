import mongoose from "mongoose";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import {
  CampaignContent,
  Candidate,
  Endorsement,
  Party,
  Referral,
  Share,
  User,
} from "@/models";
import { escapeRegex, isValidObjectId } from "@/lib/utils/security";
import type {
  PlatformStatsDTO,
  PublicCampaignContentDTO,
  PublicCandidateDTO,
  PublicPartyDTO,
} from "@/types";

export interface CandidateFilterParams {
  q?: string;
  party?: string;
  state?: string;
  constituency?: string;
  position?: string;
  electionCycle?: string;
  verification?: string;
  page?: number;
  limit?: number;
}

function mapParty(partyDoc: unknown): PublicPartyDTO | null {
  if (!partyDoc || typeof partyDoc !== "object") return null;
  const p = partyDoc as {
    _id: mongoose.Types.ObjectId;
    name: string;
    abbreviation: string;
    logo?: string;
    description?: string;
    status: "active" | "inactive";
  };
  return {
    id: String(p._id),
    name: p.name,
    abbreviation: p.abbreviation,
    logo: p.logo,
    description: p.description,
    status: p.status,
  };
}

function mapCandidate(doc: Record<string, unknown>): PublicCandidateDTO {
  return {
    id: String(doc._id),
    fullName: String(doc.fullName || ""),
    slug: String(doc.slug || ""),
    image: doc.image ? String(doc.image) : undefined,
    bio: String(doc.bio || ""),
    campaignStatement: String(doc.campaignStatement || ""),
    party: mapParty(doc.partyId),
    position: String(doc.position || ""),
    state: String(doc.state || ""),
    constituency: String(doc.constituency || ""),
    electionCycle: String(doc.electionCycle || ""),
    manifesto: String(doc.manifesto || ""),
    website: doc.website ? String(doc.website) : undefined,
    socialLinks: (doc.socialLinks as PublicCandidateDTO["socialLinks"]) || {},
    status: doc.status as PublicCandidateDTO["status"],
    verification: doc.verification as PublicCandidateDTO["verification"],
    featured: Boolean(doc.featured),
    endorsementCount: Number(doc.endorsementCount || 0),
    shareCount: Number(doc.shareCount || 0),
    serialNumber:
      typeof doc.serialNumber === "number" ? doc.serialNumber : undefined,
    age: typeof doc.age === "number" ? doc.age : undefined,
    gender: doc.gender ? String(doc.gender) : undefined,
    pwd: doc.pwd ? String(doc.pwd) : undefined,
    qualifications: doc.qualifications ? String(doc.qualifications) : undefined,
    runningMate: doc.runningMate ? String(doc.runningMate) : undefined,
    runningMateAge:
      typeof doc.runningMateAge === "number" ? doc.runningMateAge : undefined,
    runningMateGender: doc.runningMateGender
      ? String(doc.runningMateGender)
      : undefined,
    runningMatePwd: doc.runningMatePwd ? String(doc.runningMatePwd) : undefined,
    runningMateQualifications: doc.runningMateQualifications
      ? String(doc.runningMateQualifications)
      : undefined,
    remarks: doc.remarks ? String(doc.remarks) : undefined,
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : new Date().toISOString(),
    updatedAt:
      doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : new Date().toISOString(),
  };
}

export async function getPublicPlatformStats(): Promise<PlatformStatsDTO> {
  const empty: PlatformStatsDTO = {
    totalCandidates: 0,
    verifiedCandidates: 0,
    totalEndorsements: 0,
    totalShares: 0,
    totalRecommendations: 0,
    totalCitizens: 0,
  };

  if (!isMongoConfigured()) return empty;
  const db = await connectToDatabase();
  if (!db) return empty;

  try {
    const [
      totalCandidates,
      verifiedCandidates,
      totalEndorsements,
      totalShares,
      totalRecommendations,
      totalCitizens,
    ] = await Promise.all([
      Candidate.countDocuments({ status: "approved" }),
      Candidate.countDocuments({ status: "approved", verification: "verified" }),
      Endorsement.countDocuments({ status: "active" }),
      Share.countDocuments({}),
      Referral.countDocuments({}),
      User.countDocuments({ status: { $ne: "suspended" }, deletedAt: null }),
    ]);

    return {
      totalCandidates,
      verifiedCandidates,
      totalEndorsements,
      totalShares,
      totalRecommendations,
      totalCitizens,
    };
  } catch {
    return empty;
  }
}

export interface TopEndorsedCandidateDTO {
  id: string;
  fullName: string;
  slug: string;
  position: string;
  partyAbbreviation: string;
  image?: string;
  endorsementCount: number;
  shareCount: number;
}

export async function getTopEndorsedCandidates(
  limit = 6
): Promise<TopEndorsedCandidateDTO[]> {
  if (!isMongoConfigured()) return [];
  const db = await connectToDatabase();
  if (!db) return [];

  const safeLimit = Math.min(20, Math.max(1, Number(limit || 6)));

  try {
    const docs = await Candidate.find({ status: "approved" })
      .populate("partyId", "abbreviation")
      .sort({ endorsementCount: -1, shareCount: -1, fullName: 1 })
      .limit(safeLimit)
      .select("fullName slug position partyId image endorsementCount shareCount")
      .lean();

    return docs.map((doc) => {
      const party =
        doc.partyId && typeof doc.partyId === "object" && "abbreviation" in doc.partyId
          ? String((doc.partyId as { abbreviation?: string }).abbreviation || "IND")
          : "IND";
      return {
        id: String(doc._id),
        fullName: String(doc.fullName || ""),
        slug: String(doc.slug || ""),
        position: String(doc.position || ""),
        partyAbbreviation: party,
        image: doc.image ? String(doc.image) : undefined,
        endorsementCount: Number(doc.endorsementCount || 0),
        shareCount: Number(doc.shareCount || 0),
      };
    });
  } catch {
    return [];
  }
}

export interface CivicDailyTrendPoint {
  date: string;
  label: string;
  endorsements: number;
  shares: number;
  recommendations: number;
}

export interface PartyBreakdownDTO {
  abbreviation: string;
  name: string;
  candidateCount: number;
  endorsementCount: number;
  shareCount: number;
}

export interface CivicChartDataDTO {
  dailyTrend: CivicDailyTrendPoint[];
  partyBreakdown: PartyBreakdownDTO[];
}

export async function getCivicChartData(): Promise<CivicChartDataDTO> {
  const days: CivicDailyTrendPoint[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const dateKey = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-NG", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    days.push({
      date: dateKey,
      label,
      endorsements: 0,
      shares: 0,
      recommendations: 0,
    });
  }

  const empty: CivicChartDataDTO = {
    dailyTrend: days,
    partyBreakdown: [],
  };

  if (!isMongoConfigured()) return empty;
  const db = await connectToDatabase();
  if (!db) return empty;

  const startDate = new Date(`${days[0].date}T00:00:00.000Z`);

  try {
    const [endorsementRows, shareRows, referralRows, partyRows] = await Promise.all([
      Endorsement.aggregate<{ _id: string; count: number }>([
        {
          $match: {
            status: "active",
            endorsedAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$endorsedAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      Share.aggregate<{ _id: string; count: number }>([
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      Referral.aggregate<{ _id: string; count: number }>([
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      Candidate.aggregate<{
        _id: string;
        name: string;
        candidateCount: number;
        endorsementCount: number;
        shareCount: number;
      }>([
        { $match: { status: "approved" } },
        {
          $lookup: {
            from: "parties",
            localField: "partyId",
            foreignField: "_id",
            as: "party",
          },
        },
        {
          $unwind: {
            path: "$party",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: { $ifNull: ["$party.abbreviation", "IND"] },
            name: {
              $first: { $ifNull: ["$party.name", "Independent"] },
            },
            candidateCount: { $sum: 1 },
            endorsementCount: { $sum: { $ifNull: ["$endorsementCount", 0] } },
            shareCount: { $sum: { $ifNull: ["$shareCount", 0] } },
          },
        },
        {
          $sort: {
            endorsementCount: -1,
            candidateCount: -1,
            _id: 1,
          },
        },
        { $limit: 8 },
      ]),
    ]);

    const dayMap = new Map(days.map((d) => [d.date, d]));
    for (const row of endorsementRows) {
      const target = dayMap.get(row._id);
      if (target) target.endorsements = row.count;
    }
    for (const row of shareRows) {
      const target = dayMap.get(row._id);
      if (target) target.shares = row.count;
    }
    for (const row of referralRows) {
      const target = dayMap.get(row._id);
      if (target) target.recommendations = row.count;
    }

    const partyBreakdown: PartyBreakdownDTO[] = partyRows.map((row) => ({
      abbreviation: String(row._id || "IND"),
      name: String(row.name || "Independent"),
      candidateCount: Number(row.candidateCount || 0),
      endorsementCount: Number(row.endorsementCount || 0),
      shareCount: Number(row.shareCount || 0),
    }));

    return {
      dailyTrend: days,
      partyBreakdown,
    };
  } catch {
    return empty;
  }
}

export async function getUserEndorsementStatusMap(
  userId?: string | null
): Promise<Record<string, "active" | "withdrawn">> {
  if (!userId || !isValidObjectId(userId)) return {};
  if (!isMongoConfigured()) return {};
  const db = await connectToDatabase();
  if (!db) return {};

  try {
    const docs = await Endorsement.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .select("candidateId status")
      .lean();

    const map: Record<string, "active" | "withdrawn"> = {};
    for (const doc of docs) {
      map[String(doc.candidateId)] = doc.status;
    }
    return map;
  } catch {
    return {};
  }
}

export async function getFeaturedCandidates(
  limit = 24,
  q?: string,
  options?: { random?: boolean }
): Promise<PublicCandidateDTO[]> {
  if (!isMongoConfigured()) return [];
  const db = await connectToDatabase();
  if (!db) return [];

  const safeLimit = Math.min(50, Math.max(1, Number(limit || 24)));
  const query: Record<string, unknown> = {
    status: "approved",
    featured: true,
  };

  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), "i");
    query.$or = [{ fullName: rx }, { constituency: rx }, { position: rx }];
  }

  try {
    if (options?.random) {
      const sampled = await Candidate.aggregate([
        { $match: query },
        { $sample: { size: safeLimit } },
      ]);
      const populated = await Candidate.populate(sampled, { path: "partyId" });
      return populated.map((d) =>
        mapCandidate(d as unknown as Record<string, unknown>)
      );
    }

    const docs = await Candidate.find(query)
      .populate("partyId")
      .sort({ serialNumber: 1, fullName: 1 })
      .limit(safeLimit)
      .lean();

    return docs.map((d) => mapCandidate(d as unknown as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function searchPublicCandidates(params: CandidateFilterParams) {
  const page = Math.max(1, Number(params.page || 1));
  const limit = Math.min(24, Math.max(1, Number(params.limit || 12)));

  if (!isMongoConfigured()) {
    return {
      candidates: [] as PublicCandidateDTO[],
      total: 0,
      page,
      limit,
      totalPages: 0,
    };
  }

  const db = await connectToDatabase();
  if (!db) {
    return {
      candidates: [] as PublicCandidateDTO[],
      total: 0,
      page,
      limit,
      totalPages: 0,
    };
  }

  const query: Record<string, unknown> = { status: "approved" };

  if (params.q && params.q.trim()) {
    const rx = new RegExp(escapeRegex(params.q.trim()), "i");
    query.$or = [{ fullName: rx }, { constituency: rx }, { position: rx }];
  }

  if (params.party && params.party !== "all") {
    if (isValidObjectId(params.party)) {
      query.partyId = new mongoose.Types.ObjectId(params.party);
    } else {
      const partyDoc = await Party.findOne({
        abbreviation: params.party.toUpperCase(),
      }).lean();
      if (partyDoc) {
        query.partyId = partyDoc._id;
      } else {
        return {
          candidates: [] as PublicCandidateDTO[],
          total: 0,
          page,
          limit,
          totalPages: 0,
        };
      }
    }
  }

  if (params.state && params.state !== "all") {
    query.state = params.state;
  }

  if (params.constituency && params.constituency.trim()) {
    query.constituency = new RegExp(escapeRegex(params.constituency.trim()), "i");
  }

  if (params.position && params.position !== "all") {
    query.position = params.position;
  }

  if (params.electionCycle && params.electionCycle !== "all") {
    query.electionCycle = params.electionCycle;
  }

  if (params.verification && params.verification !== "all") {
    query.verification = params.verification;
  }

  const [docs, total] = await Promise.all([
    Candidate.find(query)
      .populate("partyId")
      .sort({ serialNumber: 1, fullName: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Candidate.countDocuments(query),
  ]);

  return {
    candidates: docs.map((d) => mapCandidate(d as unknown as Record<string, unknown>)),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getActiveParties(): Promise<PublicPartyDTO[]> {
  if (!isMongoConfigured()) return [];
  const db = await connectToDatabase();
  if (!db) return [];

  try {
    const docs = await Party.find({ status: "active" })
      .sort({ abbreviation: 1 })
      .lean();
    return docs.map((p) => ({
      id: String(p._id),
      name: p.name,
      abbreviation: p.abbreviation,
      logo: p.logo,
      description: p.description,
      status: p.status,
    }));
  } catch {
    return [];
  }
}

export async function getPublicCandidateBySlug(slug: string, userId?: string | null) {
  if (!isMongoConfigured()) return null;
  const db = await connectToDatabase();
  if (!db) return null;

  const doc = await Candidate.findOne({
    slug: slug.toLowerCase(),
    status: "approved",
  })
    .populate("partyId")
    .lean();

  if (!doc) return null;

  const contents = await CampaignContent.find({
    candidateId: doc._id,
    status: "published",
  })
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();

  let userEndorsementStatus: "active" | "withdrawn" | null = null;
  if (userId && isValidObjectId(userId)) {
    const endorsement = await Endorsement.findOne({
      userId: new mongoose.Types.ObjectId(userId),
      candidateId: doc._id,
    }).lean();
    if (endorsement) {
      userEndorsementStatus = endorsement.status;
    }
  }

  const mappedContents: PublicCampaignContentDTO[] = contents.map((c) => ({
    id: String(c._id),
    candidateId: String(c.candidateId),
    title: c.title,
    caption: c.caption,
    contentType: c.contentType,
    mediaUrl: c.mediaUrl,
    thumbnailUrl: c.thumbnailUrl,
    altText: c.altText,
    status: c.status,
    publishedAt: c.publishedAt ? new Date(c.publishedAt).toISOString() : undefined,
    createdAt: new Date(c.createdAt).toISOString(),
  }));

  return {
    candidate: mapCandidate(doc as unknown as Record<string, unknown>),
    contents: mappedContents,
    userEndorsementStatus,
  };
}

export async function getSimilarCandidates(
  excludeId: string,
  limit = 4
): Promise<PublicCandidateDTO[]> {
  if (!isMongoConfigured()) return [];
  const db = await connectToDatabase();
  if (!db) return [];

  try {
    const match: Record<string, unknown> = { status: "approved" };
    if (isValidObjectId(excludeId)) {
      match._id = { $ne: new mongoose.Types.ObjectId(excludeId) };
    }

    const sampled = await Candidate.aggregate([
      { $match: match },
      { $sample: { size: Math.max(1, limit) } },
    ]);

    const populated = await Candidate.populate(sampled, { path: "partyId" });
    return populated.map((d) =>
      mapCandidate(d as unknown as Record<string, unknown>)
    );
  } catch {
    return [];
  }
}
