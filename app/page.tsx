import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HomeMotionProvider } from "@/components/home/HomeMotionProvider";
import { HomeHero } from "@/components/home/HomeHero";
import { CoreActionsSection } from "@/components/home/CoreActionsSection";
import { CandidateDiscoverySection } from "@/components/home/CandidateDiscoverySection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { PlatformImpactSection } from "@/components/home/PlatformImpactSection";
import { CandidateEnrolmentBanner } from "@/components/home/CandidateEnrolmentBanner";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getActiveParties,
  getFeaturedCandidates,
  getPublicPlatformStats,
  getUserEndorsementStatusMap,
} from "@/services/candidateService";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  const [stats, featuredCandidates, parties, settings, endorsementMap] =
    await Promise.all([
      getPublicPlatformStats(),
      getFeaturedCandidates(8, undefined, { random: true }),
      getActiveParties(),
      getPlatformSettings(),
      getUserEndorsementStatusMap(user?.id),
    ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0266FC] text-white">
      <SiteHeader user={user} />

      <HomeMotionProvider>
        <main className="flex-1 bg-[#0266FC]">
          {settings.homepageAnnouncement && (
            <div className="border-b border-white/25 bg-[#0266FC] px-4 py-2.5 text-center text-sm font-medium text-white">
              {settings.homepageAnnouncement}
            </div>
          )}

          <HomeHero />

          <CoreActionsSection />

          <CandidateDiscoverySection
            initialCandidates={featuredCandidates}
            initialTotal={featuredCandidates.length}
            parties={parties}
            isAuthenticated={Boolean(user)}
            referralCode={user?.referralCode}
            initialEndorsementMap={endorsementMap}
          />

          <HowItWorksSection />

          <PlatformImpactSection stats={stats} />

          <CandidateEnrolmentBanner />
        </main>
      </HomeMotionProvider>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
