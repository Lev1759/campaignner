import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CandidateDirectoryClient } from "@/components/public/CandidateDirectoryClient";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getActiveParties,
  searchPublicCandidates,
} from "@/services/candidateService";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Candidate Directory",
  description:
    "Browse verified Nigerian political candidates alphabetically by party, state, constituency, office, and election cycle.",
  openGraph: {
    title: "Candidate Directory | Campaignner",
    description:
      "Browse verified Nigerian political candidates alphabetically by party, state, constituency, office, and election cycle.",
    type: "website",
    images: [
      {
        url: "/og/candidates-og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Campaignner Candidate Directory — Discover verified candidates by party, state & office",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Candidate Directory | Campaignner",
    description:
      "Browse verified Nigerian political candidates alphabetically by party, state, constituency, office, and election cycle.",
    images: ["/og/candidates-og.jpg"],
  },
};

export default async function CandidatesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : undefined;

  const [user, directory, parties, settings] = await Promise.all([
    getCurrentUser(),
    searchPublicCandidates({
      q: pick("q"),
      party: pick("party"),
      state: pick("state"),
      constituency: pick("constituency"),
      position: pick("position"),
      electionCycle: pick("electionCycle"),
      verification: pick("verification"),
      page: Number(pick("page") || 1),
      limit: 12,
    }),
    getActiveParties(),
    getPlatformSettings(),
  ]);

  const cycleNames = settings.electionCycles.map((c) => c.name);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-[#0266FC]">
            Candidate Directory
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            Browse approved candidates in alphabetical order. Campaignner does
            not rank candidates by political preference or algorithmic
            popularity.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
          }
        >
          <CandidateDirectoryClient
            initialCandidates={directory.candidates}
            initialTotal={directory.total}
            initialTotalPages={directory.totalPages}
            parties={parties}
            electionCycles={cycleNames}
          />
        </Suspense>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
