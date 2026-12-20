import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Campaignner Privacy Policy and Nigeria Data Protection Act (NDPA) compliance commitments.",
};

export default async function PrivacyPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#0266FC]">
          Privacy Policy
        </h1>
        <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-5 text-sm leading-relaxed text-slate-700">
          <p>
            Campaignner processes personal data in accordance with the Nigeria
            Data Protection Act (NDPA) and principles of data minimization,
            purpose limitation, and citizen control.
          </p>
          <h2 className="text-base font-semibold text-[#0266FC]">
            1. Authentication &amp; Account Information
          </h2>
          <p>
            Citizen accounts authenticate via Clerk using Google, Facebook, or X.
            We store your name, email address, profile avatar, and unique
            referral code to operate your account and prevent duplicate
            endorsements.
          </p>
          <h2 className="text-base font-semibold text-[#0266FC]">
            2. Referral &amp; Recommendation Confidentiality
          </h2>
          <p>
            When you share a recommendation link, Campaignner records aggregate
            visit counts and attributed registrations. Referrers never receive
            access to referred citizens&apos; names, emails, political
            endorsements, or browsing history.
          </p>
          <h2 className="text-base font-semibold text-[#0266FC]">
            3. Withdrawal &amp; Account Deletion
          </h2>
          <p>
            Citizens may withdraw any endorsement at any time and may request
            full account deletion and anonymization from Account Settings or by
            contacting{" "}
            <a
              href={`mailto:${settings.supportEmail}`}
              className="text-[#0266FC] hover:underline"
            >
              {settings.supportEmail}
            </a>
            .
          </p>
        </div>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
