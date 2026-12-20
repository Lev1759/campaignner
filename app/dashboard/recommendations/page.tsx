import { getCurrentUser } from "@/lib/auth/session";
import { getCitizenReferralSummary } from "@/services/referralService";
import { CitizenRecommendationsClient } from "@/components/dashboard/CitizenRecommendationsClient";

export const dynamic = "force-dynamic";

export default async function CitizenRecommendationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const summary = await getCitizenReferralSummary(user.id);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://campaignner.com";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Peer-to-Peer Recommendations
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share your personal recommendation link and monitor anonymized visit
          and sign-up metrics.
        </p>
      </div>

      <CitizenRecommendationsClient
        referralCode={user.referralCode}
        sharerName={user.name}
        appUrl={appUrl}
        summary={summary}
      />
    </div>
  );
}
