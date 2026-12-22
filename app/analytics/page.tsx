import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PublicAnalyticsClient } from "@/components/analytics/PublicAnalyticsClient";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getCivicChartData,
  getPublicPlatformStats,
  getTopEndorsedCandidates,
} from "@/services/candidateService";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Civic Analytics",
  description:
    "View real-time civic activity across Campaignner and the live countdown to Nigeria's 2027 General Elections.",
};

export default async function PublicAnalyticsPage() {
  const [user, stats, topCandidates, chartData, settings] = await Promise.all([
    getCurrentUser(),
    getPublicPlatformStats(),
    getTopEndorsedCandidates(6),
    getCivicChartData(),
    getPlatformSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <PublicAnalyticsClient
          initialStats={stats}
          initialTopCandidates={topCandidates}
          initialChartData={chartData}
          initialUpdatedAt={new Date().toISOString()}
        />
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
