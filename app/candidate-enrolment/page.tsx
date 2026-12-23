import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CandidateEnrolmentForm } from "@/components/public/CandidateEnrolmentForm";
import { getCurrentUser } from "@/lib/auth/session";
import { getActiveParties } from "@/services/candidateService";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Candidate Enrolment",
  description:
    "Apply for a verified political candidate profile on Campaignner through administrative review.",
  openGraph: {
    title: "Candidate Enrolment | Campaignner",
    description:
      "Apply for a verified political candidate profile on Campaignner through administrative review.",
    type: "website",
    images: [
      {
        url: "/og/enrolment-og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Campaignner Candidate Enrolment — Apply for a verified public candidate profile",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Candidate Enrolment | Campaignner",
    description:
      "Apply for a verified political candidate profile on Campaignner through administrative review.",
    images: ["/og/enrolment-og.jpg"],
  },
};

export default async function CandidateEnrolmentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, user, parties, settings] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getActiveParties(),
    getPlatformSettings(),
  ]);

  const initialRef = typeof sp.ref === "string" ? sp.ref : undefined;
  const cycleNames = settings.electionCycles.map((c) => c.name);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-[#0266FC]">
            Candidate Enrolment
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Candidates cannot self-register directly as verified candidates.
            Submit your credentials for administrative review using either
            enrolment method below.
          </p>
        </div>

        {/* Two enrolment methods */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0266FC]">
              Method 1: Contact Campaignner Administration Directly
            </p>
            <p className="text-xs text-slate-600">
              Party secretariats or official campaign coordinators may email
              verification inquiries directly.
            </p>
          </div>
          <a
            href={`mailto:${settings.candidateEnrolmentEmail}?subject=Candidate%20Enrolment%20Inquiry`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0266FC] hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Mail className="h-4 w-4" />
            {settings.candidateEnrolmentEmail}
          </a>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-[#0266FC]">
            Method 2: Submit Online Enrolment Application
          </p>
          <CandidateEnrolmentForm
            parties={parties}
            electionCycles={cycleNames}
            initialRef={initialRef}
          />
        </div>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
