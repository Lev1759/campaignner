import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PWAInstallGuideClient } from "@/components/pwa/PWAInstallGuideClient";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Install App (Android & iOS)",
  description:
    "Step-by-step graphical guide to installing the Campaignner web app on Android (Chrome) and iOS (Safari) for fast home-screen access.",
  openGraph: {
    title: "Install Campaignner App | Android & iOS",
    description:
      "Step-by-step graphical guide to installing the Campaignner web app on Android (Chrome) and iOS (Safari).",
    type: "website",
    images: [
      {
        url: "/og/campaignner-og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Campaignner — Install on Android & iOS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Install Campaignner App | Android & iOS",
    description:
      "Step-by-step graphical guide to installing the Campaignner web app on Android (Chrome) and iOS (Safari).",
    images: ["/og/campaignner-og.jpg"],
  },
};

export default async function InstallAppPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:py-14 space-y-8">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0266FC]">
            Install Guide
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0266FC] sm:text-4xl text-balance">
            Install Campaignner on Your Phone
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Follow these visual steps to add Campaignner to your Android or iOS
            home screen for quick, full-screen access.
          </p>
        </div>

        <PWAInstallGuideClient />
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
