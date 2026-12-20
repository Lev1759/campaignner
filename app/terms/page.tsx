import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms governing public political endorsements, candidate enrolment, and peer recommendations on Campaignner.",
};

export default async function TermsPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#0266FC]">
          Terms of Use
        </h1>
        <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-5 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-[#0266FC]">
            1. Nature of Endorsements
          </h2>
          <p>
            A public endorsement on Campaignner is a voluntary expression of
            civic support. It does not constitute an official vote, ballot
            commitment, or electoral outcome under Nigerian law or INEC
            regulations.
          </p>
          <h2 className="text-base font-semibold text-[#0266FC]">
            2. Prohibition of Automated or Paid Manipulation
          </h2>
          <p>
            Automated endorsements, artificial referral traffic, paid
            endorsement schemes, and impersonation of political candidates are
            strictly prohibited and result in immediate account suspension.
          </p>
          <h2 className="text-base font-semibold text-[#0266FC]">
            3. Candidate Verification &amp; Content Governance
          </h2>
          <p>
            Verified candidate profiles are approved by platform administrators.
            Campaignner reserves the right to remove policy-violating content or
            revoke verification where inaccurate or misleading information is
            published.
          </p>
        </div>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
