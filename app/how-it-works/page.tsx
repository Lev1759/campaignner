import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Explore the 5-step Campaignner mobile walkthrough from discovering candidates and signing in, to endorsing, recommending, and tracking live civic analytics.",
  openGraph: {
    title: "How It Works | Campaignner",
    description:
      "Explore the 5-step Campaignner mobile walkthrough from discovering candidates and signing in, to endorsing, recommending, and tracking live civic analytics.",
    type: "website",
    images: [
      {
        url: "/og/how-it-works-og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "How Campaignner Works — Discover, Endorse, Share, Recommend",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "How It Works | Campaignner",
    description:
      "Explore the 5-step Campaignner mobile walkthrough from discovering candidates and signing in, to endorsing, recommending, and tracking live civic analytics.",
    images: ["/og/how-it-works-og.jpg"],
  },
};

export default async function HowItWorksPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 space-y-12">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0266FC] sm:text-4xl text-balance">
            How Campaignner Works
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Campaignner is purpose-built around three distinct civic actions:
            Endorse, Share, and Recommend. Walk through every step inside the
            interactive mobile preview below.
          </p>
        </div>

        <HowItWorksSection variant="onLight" embedded />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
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
            className="inline-flex items-center gap-2 rounded-3xl bg-[#0266FC] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0152CC]"
          >
            Explore Candidates
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/analytics"
            className="inline-flex items-center justify-center rounded-3xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0266FC] hover:bg-slate-50"
          >
            Live Analytics
          </Link>
          <Link
            href="/candidate-enrolment"
            className="inline-flex items-center justify-center rounded-3xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0266FC] hover:bg-slate-50"
          >
            Candidate Enrolment
          </Link>
          <Link
            href="/install"
            className="inline-flex items-center justify-center rounded-3xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0266FC] hover:bg-slate-50"
          >
            Install App Guide
          </Link>
        </div>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
