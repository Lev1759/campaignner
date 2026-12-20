import mongoose from "mongoose";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Referral, User } from "@/models";
import { getPlatformSettings } from "@/services/settingsService";
import { isValidObjectId } from "@/lib/utils/security";

export async function recordReferralVisit(params: {
  referralCode: string;
  anonymousSessionId: string;
  candidateId?: string | null;
  destination: string;
}) {
  if (!isMongoConfigured()) return null;
  const db = await connectToDatabase();
  if (!db) return null;

  const code = params.referralCode.trim().toUpperCase();
  const referrer = await User.findOne({
    referralCode: code,
    status: { $ne: "suspended" },
    deletedAt: null,
  }).lean();

  if (!referrer) {
    return null;
  }

  const settings = await getPlatformSettings();
  const windowMs = (settings.referralAttributionWindowDays || 30) * 24 * 60 * 60 * 1000;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);

  const validCandidateId =
    params.candidateId && isValidObjectId(params.candidateId)
      ? new mongoose.Types.ObjectId(params.candidateId)
      : null;

  const existing = await Referral.findOne({
    referralCode: code,
    anonymousSessionId: params.anonymousSessionId,
  });

  if (existing) {
    await Referral.updateOne(
      { _id: existing._id },
      {
        $inc: { visitCount: 1 },
        $set: { lastVisitAt: now },
      }
    );
    return {
      referralId: String(existing._id),
      referrerId: String(referrer._id),
      referralCode: code,
      candidateId: validCandidateId ? String(validCandidateId) : null,
      expiresAt: existing.expiresAt.getTime(),
      isDuplicateVisit: true,
    };
  }

  const created = await Referral.create({
    referrerId: referrer._id,
    referralCode: code,
    candidateId: validCandidateId,
    destination: params.destination.slice(0, 300),
    anonymousSessionId: params.anonymousSessionId,
    visitCount: 1,
    registrationStatus: "visited",
    firstVisitAt: now,
    lastVisitAt: now,
    expiresAt,
  });

  return {
    referralId: String(created._id),
    referrerId: String(referrer._id),
    referralCode: code,
    candidateId: validCandidateId ? String(validCandidateId) : null,
    expiresAt: expiresAt.getTime(),
    isDuplicateVisit: false,
  };
}

export async function getCitizenReferralSummary(userId: string) {
  if (!isMongoConfigured() || !isValidObjectId(userId)) {
    return {
      totalUniqueVisits: 0,
      totalPageViews: 0,
      attributedRegistrations: 0,
      conversionRate: 0,
      history: [],
    };
  }

  await connectToDatabase();
  const uId = new mongoose.Types.ObjectId(userId);

  const records = await Referral.find({ referrerId: uId })
    .select("destination registrationStatus visitCount firstVisitAt convertedAt candidateId")
    .sort({ firstVisitAt: -1 })
    .limit(50)
    .lean();

  const totalUniqueVisits = records.length;
  const totalPageViews = records.reduce((acc, r) => acc + (r.visitCount || 1), 0);
  const attributedRegistrations = records.filter(
    (r) => r.registrationStatus === "registered"
  ).length;
  const conversionRate =
    totalUniqueVisits > 0
      ? Number(((attributedRegistrations / totalUniqueVisits) * 100).toFixed(1))
      : 0;

  // Strictly privacy-preserving: NO referredUserId, NO user names, NO endorsements
  const history = records.map((r) => ({
    id: String(r._id),
    destination: r.destination,
    status: r.registrationStatus,
    visitCount: r.visitCount,
    firstVisitAt: r.firstVisitAt.toISOString(),
    convertedAt: r.convertedAt ? r.convertedAt.toISOString() : null,
  }));

  return {
    totalUniqueVisits,
    totalPageViews,
    attributedRegistrations,
    conversionRate,
    history,
  };
}
