import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Campaignner",
  description:
    "Learn about Campaignner's mission, verification standards, political neutrality, and data privacy commitments in Nigeria.",
};

export default async function AboutPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-[#0266FC]">
            About Campaignner
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            One candidate. Multiple citizen endorsements. Wider personal
            recommendations. Measurable campaign reach.
          </p>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#0266FC]">
            Purpose &amp; Civic Integrity
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Campaignner provides political candidates and citizens in Nigeria
            with a structured, transparent space to publish official campaign
            records and express voluntary public support beyond traditional
            broadcast and rally channels.
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            To preserve clarity and prevent online harassment or manipulation,
            Campaignner deliberately excludes comment threads, discussion
            forums, direct messaging, paid endorsements, and algorithmic
            popularity ranking.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#0266FC]">
            Candidate Verification Policy
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            {settings.whyVerificationMatters}
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            Candidates cannot self-approve or alter their verification badge,
            party affiliation, or constituency records. Every application is
            reviewed by authorized platform administrators, and all
            verification decisions are recorded in immutable audit logs.
          </p>
          <div className="pt-2">
            <Link
              href="/candidate-enrolment"
              className="text-sm font-semibold text-[#0266FC] hover:underline"
            >
              Submit a candidate enrolment application →
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
