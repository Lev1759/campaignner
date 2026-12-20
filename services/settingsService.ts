import {
  DEFAULT_ELECTION_CYCLES,
  OFFICIAL_ADMIN_EMAIL,
  OFFICIAL_SUPPORT_EMAIL,
} from "@/constants/nigeria";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { PlatformSettings } from "@/models";

export interface PlatformSettingsDTO {
  platformName: string;
  officialContactEmail: string;
  candidateEnrolmentEmail: string;
  supportEmail: string;
  referralAttributionWindowDays: number;
  requireVerificationForPublicDirectory: boolean;
  electionCycles: Array<{ name: string; year: number; isActive: boolean }>;
  homepageAnnouncement: string;
  whyVerificationMatters: string;
}

const DEFAULT_SETTINGS: PlatformSettingsDTO = {
  platformName: "Campaignner",
  officialContactEmail: OFFICIAL_ADMIN_EMAIL,
  candidateEnrolmentEmail: OFFICIAL_ADMIN_EMAIL,
  supportEmail: OFFICIAL_SUPPORT_EMAIL,
  referralAttributionWindowDays: 30,
  requireVerificationForPublicDirectory: false,
  electionCycles: [...DEFAULT_ELECTION_CYCLES],
  homepageAnnouncement: "",
  whyVerificationMatters:
    "Every verified candidate on Campaignner undergoes administrative identity and candidacy review so citizens can rely on accurate political office, party, and constituency records.",
};

export async function getPlatformSettings(): Promise<PlatformSettingsDTO> {
  if (!isMongoConfigured()) {
    return DEFAULT_SETTINGS;
  }

  const db = await connectToDatabase();
  if (!db) {
    return DEFAULT_SETTINGS;
  }

  try {
    const existing = await PlatformSettings.findOne({ key: "default" }).lean();
    const settings =
      existing ??
      (
        await PlatformSettings.create({
          key: "default",
          ...DEFAULT_SETTINGS,
        })
      ).toObject();

    return {
      platformName: settings.platformName || DEFAULT_SETTINGS.platformName,
      officialContactEmail:
        settings.officialContactEmail || DEFAULT_SETTINGS.officialContactEmail,
      candidateEnrolmentEmail:
        settings.candidateEnrolmentEmail || DEFAULT_SETTINGS.candidateEnrolmentEmail,
      supportEmail: settings.supportEmail || DEFAULT_SETTINGS.supportEmail,
      referralAttributionWindowDays:
        settings.referralAttributionWindowDays ?? 30,
      requireVerificationForPublicDirectory:
        settings.requireVerificationForPublicDirectory ?? false,
      electionCycles:
        settings.electionCycles?.length > 0
          ? settings.electionCycles.map((c) => ({
              name: c.name,
              year: c.year,
              isActive: c.isActive,
            }))
          : [...DEFAULT_ELECTION_CYCLES],
      homepageAnnouncement: settings.homepageAnnouncement || "",
      whyVerificationMatters:
        settings.whyVerificationMatters || DEFAULT_SETTINGS.whyVerificationMatters,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
