import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Understand how Campaignner separates discovering candidates, declaring public endorsements, sharing materials, and recommending via referral links.",
};

export default async function HowItWorksPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-12">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-[#0266FC]">
            How Campaignner Works
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Campaignner is purpose-built around three distinct civic actions:
            Endorse, Share, and Recommend. It is not a social media feed, forum,
            or debate platform.
          </p>
        </div>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
            <p className="text-xs font-mono font-semibold text-[#0266FC]">
              01. Discover
            </p>
            <h2 className="text-lg font-semibold text-[#0266FC]">
              Explore Candidates
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Search and filter approved candidates alphabetically by state,
              constituency, political party, office, and election cycle.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
            <p className="text-xs font-mono font-semibold text-[#0266FC]">
              02. Endorse
            </p>
            <h2 className="text-lg font-semibold text-[#0266FC]">
              Public Voluntary Support
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Signed-in citizens can record one active endorsement per candidate
              and withdraw or re-endorse at any time.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
            <p className="text-xs font-mono font-semibold text-[#0266FC]">
              03. Share &amp; Recommend
            </p>
            <h2 className="text-lg font-semibold text-[#0266FC]">
              Personal Recommendations
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Use your personal referral link to introduce candidates via
              WhatsApp, X, Facebook, Telegram, or QR code.
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#0266FC]">
            Important Distinctions
          </h2>
          <ul className="space-y-3 text-sm leading-relaxed text-slate-700 list-disc list-inside">
            <li>
              An endorsement expresses voluntary public support on Campaignner
              and is not an official electoral ballot or vote.
            </li>
            <li>
              Recording a share tracks only that a share action was initiated;
              it does not claim or verify delivery, opening, or reading.
            </li>
            <li>
              A peer recommendation never automatically endorses a candidate on
              anyone&apos;s behalf. Recipients decide independently.
            </li>
            <li>
              Referrers see aggregate visit and registration counts only, never
              the political choices or endorsements of referred citizens.
            </li>
          </ul>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/candidates"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC]"
          >
            Explore Candidates
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/candidate-enrolment"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0266FC] hover:bg-slate-50"
          >
            Candidate Enrolment
          </Link>
        </div>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
