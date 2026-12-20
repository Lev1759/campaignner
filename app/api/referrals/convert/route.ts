import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { getActiveReferralCookie } from "@/lib/referral";
import { Referral, User } from "@/models";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Authentication required", 401);
  }
  if (!isMongoConfigured()) {
    return apiSuccess({ converted: false });
  }

  const activeCookie = await getActiveReferralCookie();
  if (!activeCookie) {
    return apiSuccess({ converted: false, reason: "no_active_referral" });
  }

  await connectToDatabase();

  const referrer = await User.findOne({
    referralCode: activeCookie.referralCode.toUpperCase(),
    deletedAt: null,
  }).lean();

  // Prevent self-referral
  if (!referrer || String(referrer._id) === user.id || referrer.email === user.email) {
    return apiSuccess({ converted: false, reason: "self_referral_blocked" });
  }

  // Only convert if user wasn't already attributed
  const dbUser = await User.findById(user.id).select("referredBy").lean();
  if (dbUser?.referredBy) {
    return apiSuccess({ converted: false, reason: "already_attributed" });
  }

  await Promise.all([
    User.updateOne({ _id: user.id, referredBy: null }, { $set: { referredBy: referrer._id } }),
    Referral.findOneAndUpdate(
      {
        referralCode: activeCookie.referralCode.toUpperCase(),
        anonymousSessionId: activeCookie.sessionId,
        registrationStatus: "visited",
      },
      {
        $set: {
          referredUserId: user.id,
          registrationStatus: "registered",
          convertedAt: new Date(),
        },
      }
    ),
  ]);

  return apiSuccess({ converted: true });
}
