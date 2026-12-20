import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ContactFormClient } from "@/components/public/ContactFormClient";
import { getCurrentUser } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Administration",
  description:
    "Contact Campaignner administration for verification inquiries, candidate edit requests, support, or data protection requests.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; candidate?: string; section?: string }>;
}) {
  const [user, settings, params] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
    searchParams,
  ]);

  const initialSubject = params.subject?.trim() || "";
  const sectionText = params.section?.trim();
  const initialMessage = params.candidate?.trim()
    ? `Hello Campaignner Admin,\n\nI would like to request an edit/update for the candidate profile: ${params.candidate.trim()}${
        sectionText ? ` (Section: ${sectionText})` : ""
      }.\n\nDetails to update:\n- `
    : "";

  return (
    <div className="min-h-screen flex flex-col bg-[#0266FC] text-white">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Contact Campaignner
          </h1>
          <p className="text-sm text-white/90">
            Reach our team for candidate edit requests, verification inquiries,
            privacy requests, or technical support.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="rounded-2xl border border-white/30 bg-[#0266FC] p-6 space-y-4">
            <div>
              <p className="text-xs font-medium text-white/80">
                Administration &amp; Enrolment
              </p>
              <a
                href={`mailto:${settings.candidateEnrolmentEmail}`}
                className="text-sm font-semibold text-white hover:underline break-all"
              >
                {settings.candidateEnrolmentEmail}
              </a>
            </div>
            <div>
              <p className="text-xs font-medium text-white/80">Support</p>
              <a
                href={`mailto:${settings.supportEmail}`}
                className="text-sm font-semibold text-white hover:underline break-all"
              >
                {settings.supportEmail}
              </a>
            </div>
          </div>

          <div className="md:col-span-2 rounded-2xl border border-white/30 bg-[#0266FC] p-6">
            <ContactFormClient
              initialSubject={initialSubject}
              initialMessage={initialMessage}
            />
          </div>
        </div>
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
