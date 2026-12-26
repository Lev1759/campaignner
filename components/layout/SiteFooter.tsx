import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PWAInstallButton } from "@/components/pwa/PWAInstallButton";
import { getCurrentUser } from "@/lib/auth/session";

interface SiteFooterProps {
  contactEmail?: string;
  isAdmin?: boolean;
}

export async function SiteFooter({
  contactEmail = "admin@campaignner.com",
  isAdmin,
}: SiteFooterProps) {
  const showAdminDashboard =
    typeof isAdmin === "boolean"
      ? isAdmin
      : (await getCurrentUser())?.role === "admin";
  return (
    <footer className="border-t border-white/25 bg-[#0266FC] text-white mt-auto pb-16 md:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              aria-label="Campaignner"
              className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-xl"
            >
              <img
                src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
                alt="Campaignner"
                className="h-12 w-12 rounded-xl object-contain shrink-0"
              />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-white/95">
              Your Voice. Your Support. Your Choice. An independent public
              political endorsement and peer-to-peer recommendation platform
              built for transparent civic participation in Nigeria.
            </p>
            <p className="max-w-md text-xs leading-relaxed text-white/85">
              Disclosure: Public endorsements on Campaignner express voluntary
              citizen support and do not constitute official ballots, votes, or
              guaranteed electoral outcomes.
            </p>
            <div className="pt-1">
              <PWAInstallButton compact dark />
            </div>
          </div>

          <div className="md:col-span-3 md:col-start-7 space-y-3">
            <h3 className="text-sm font-semibold text-white">Explore</h3>
            <ul className="space-y-2.5 text-sm text-white/90">
              <li>
                <Link
                  href="/candidates"
                  className="transition-opacity hover:opacity-80"
                >
                  Candidates
                </Link>
              </li>
              <li>
                <Link
                  href="/analytics"
                  className="transition-opacity hover:opacity-80"
                >
                  Analytics
                </Link>
              </li>
              <li>
                <Link
                  href="/how-it-works"
                  className="transition-opacity hover:opacity-80"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/install"
                  className="transition-opacity hover:opacity-80"
                >
                  Install App
                </Link>
              </li>
              <li>
                <Link
                  href="/candidate-enrolment"
                  className="transition-opacity hover:opacity-80"
                >
                  Candidate Enrolment
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-opacity hover:opacity-80"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Legal &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-white/90">
              <li>
                <Link
                  href="/contact"
                  className="transition-opacity hover:opacity-80"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-opacity hover:opacity-80"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-opacity hover:opacity-80"
                >
                  Terms
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-white/90 transition-opacity hover:opacity-80"
                >
                  {contactEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/25 pt-6 text-xs text-white/85 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Campaignner. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            {showAdminDashboard ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 font-semibold text-white underline underline-offset-4 transition-opacity hover:opacity-80"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Admin Dashboard
              </Link>
            ) : process.env.NODE_ENV === "development" ? (
              <Link
                href="/admin"
                className="font-semibold text-white underline underline-offset-4 transition-opacity hover:opacity-80"
              >
                Admin Preview (Dev)
              </Link>
            ) : null}
            <p>Independent of INEC and all registered political parties.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
