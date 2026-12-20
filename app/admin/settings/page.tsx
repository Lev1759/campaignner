import { getPlatformSettings } from "@/services/settingsService";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getPlatformSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Platform Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure active election cycles, official communications, referral
          attribution rules, and verification requirements.
        </p>
      </div>

      <AdminSettingsClient
        initialSettings={{
          platformName: settings.platformName,
          officialContactEmail: settings.officialContactEmail,
          candidateEnrolmentEmail: settings.candidateEnrolmentEmail,
          supportEmail: settings.supportEmail,
          referralAttributionWindowDays: settings.referralAttributionWindowDays,
          requireVerificationForPublicDirectory:
            settings.requireVerificationForPublicDirectory,
          homepageAnnouncement: settings.homepageAnnouncement || "",
          whyVerificationMatters: settings.whyVerificationMatters,
          electionCycles: settings.electionCycles.map((c) => ({
            name: c.name,
            year: c.year,
            isActive: c.isActive,
          })),
        }}
      />
    </div>
  );
}
