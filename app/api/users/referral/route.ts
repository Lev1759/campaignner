import { getCurrentUser } from "@/lib/auth/session";
import { getCitizenReferralSummary } from "@/services/referralService";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Authentication required", 401);
  }

  const summary = await getCitizenReferralSummary(user.id);
  return apiSuccess({
    referralCode: user.referralCode,
    ...summary,
  });
}
