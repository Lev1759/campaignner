import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ReferralTracker } from "@/components/shared/ReferralTracker";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export default async function ReferralLandingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const [{ code }, user, settings] = await Promise.all([
    params,
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  const cleanCode = code.toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <ReferralTracker
        referralCode={cleanCode}
        destination={`/r/${cleanCode}`}
      />

      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-xl border border-slate-200 bg-white p-8 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0266FC]">
            <CheckCircle2 className="h-4 w-4" />
            Peer Recommendation Link ({cleanCode})
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#0266FC] sm:text-3xl">
            Someone in your network invited you to explore Campaignner.
          </h1>

          <p className="text-sm leading-relaxed text-slate-600">
            Campaignner is a verified public political endorsement and
            peer-to-peer recommendation platform for Nigeria. Receiving a
            recommendation never commits or endorses a candidate on your behalf
            — you independently explore candidates and decide whom you support.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/candidates"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC] transition-colors"
            >
              Explore Verified Candidates
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0266FC] hover:bg-slate-50"
              >
                Create Citizen Account
              </Link>
            )}
          </div>
        </div>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
