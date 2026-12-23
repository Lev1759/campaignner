import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { OfflineIndicator } from "@/components/pwa/OfflineIndicator";
import { TrafficTracker } from "@/components/analytics/TrafficTracker";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://campaignner.com";
const BRAND_TITLE = "Campaignner — Endorse. Share. Recommend.";
const BRAND_DESCRIPTION =
  "Discover political candidates, publicly endorse the people you support, and share their campaigns through your personal network.";

export const viewport: Viewport = {
  themeColor: "#0266FC",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: BRAND_TITLE,
    template: "%s | Campaignner",
  },
  description: BRAND_DESCRIPTION,
  applicationName: "Campaignner",
  keywords: [
    "Campaignner",
    "political endorsement Nigeria",
    "candidate directory Nigeria",
    "civic technology Nigeria",
    "peer-to-peer recommendation",
    "political manifesto",
  ],
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Campaignner",
  },
  icons: {
    icon: "/assets/aistudio/Campaignner-logo-main_39b6fb8b.png",
    shortcut: "/assets/aistudio/Campaignner-logo-main_39b6fb8b.png",
    apple: "/assets/aistudio/Campaignner-logo-main_39b6fb8b.png",
  },
  openGraph: {
    title: BRAND_TITLE,
    description: BRAND_DESCRIPTION,
    url: SITE_URL,
    siteName: "Campaignner",
    locale: "en_NG",
    type: "website",
    images: [
      {
        url: "/og/campaignner-og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Campaignner — Your Voice. Your Support. Your Choice.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND_TITLE,
    description: BRAND_DESCRIPTION,
    images: ["/og/campaignner-og.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#0266FC] text-white">
        <AppProviders clerkPublishableKey={clerkKey}>
          {children}
          <ServiceWorkerRegister />
          <OfflineIndicator />
          <TrafficTracker />
        </AppProviders>
      </body>
    </html>
  );
}
