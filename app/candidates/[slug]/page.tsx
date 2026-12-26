import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Globe } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { VerificationBadge } from "@/components/shared/VerificationBadge";
import { EndorsementAction } from "@/components/shared/EndorsementAction";
import { ReferralTracker } from "@/components/shared/ReferralTracker";
import { CandidateContentGallery } from "@/components/public/CandidateContentGallery";
import { CandidateEditMenu } from "@/components/shared/CandidateEditMenu";
import { CandidateCard } from "@/components/shared/CandidateCard";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getPublicCandidateBySlug,
  getSimilarCandidates,
} from "@/services/candidateService";
import { getPlatformSettings } from "@/services/settingsService";
import { isSafeHttpUrl } from "@/lib/utils/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicCandidateBySlug(slug);
  if (!data) {
    return { title: "Candidate Not Found" };
  }
  const { candidate } = data;
  const title = `${candidate.fullName} — ${candidate.position} (${candidate.state})`;
  const description =
    candidate.campaignStatement ||
    candidate.bio.slice(0, 160) ||
    `View ${candidate.fullName}'s verified political profile, manifesto, and endorsements on Campaignner.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      images: candidate.image
        ? [{ url: candidate.image, alt: candidate.fullName }]
        : [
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
      title,
      description,
      images: [candidate.image || "/og/campaignner-og.jpg"],
    },
  };
}

export default async function CandidateProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, sp, user, settings] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  const data = await getPublicCandidateBySlug(slug, user?.id);
  if (!data) {
    notFound();
  }

  const { candidate, contents, userEndorsementStatus } = data;
  const similarCandidates = await getSimilarCandidates(candidate.id, 4);
  const refCode = typeof sp.ref === "string" ? sp.ref : undefined;

  const isUnverified = candidate.verification !== "verified";
  const partyAbbr = candidate.party?.abbreviation || "Independent";
  const makeEditHref = (section?: string) => {
    const params = new URLSearchParams({
      subject: `Edit Request: ${candidate.fullName} (${partyAbbr})${
        section ? ` — ${section}` : ""
      }`,
      candidate: candidate.fullName,
    });
    if (section) params.set("section", section);
    return `/contact?${params.toString()}`;
  };

  const editMenuItems = [
    { label: "Edit Profile Details", href: makeEditHref("Profile Details") },
    { label: "Edit Campaign Statement", href: makeEditHref("Campaign Statement") },
    { label: "Edit Biography", href: makeEditHref("Biography & Public Record") },
    { label: "Edit Manifesto", href: makeEditHref("Manifesto & Policy Priorities") },
  ];

  const initials = candidate.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  const socialEntries = [
    { label: "Website", url: candidate.website },
    { label: "X (Twitter)", url: candidate.socialLinks?.x },
    { label: "Facebook", url: candidate.socialLinks?.facebook },
    { label: "Instagram", url: candidate.socialLinks?.instagram },
    { label: "LinkedIn", url: candidate.socialLinks?.linkedin },
  ].filter((item) => item.url && isSafeHttpUrl(item.url));

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <ReferralTracker
        referralCode={refCode}
        candidateId={candidate.id}
        destination={`/candidates/${candidate.slug}`}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-4 pb-12 sm:px-6 sm:pt-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/candidates"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0152CC]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Candidate Directory
          </Link>
        </div>

        {/* Hero Portrait Banner */}
        <section className="relative -mx-4 overflow-hidden bg-slate-900 sm:mx-0 sm:rounded-2xl sm:shadow-sm">
          <div className="relative h-72 w-full sm:h-96 md:h-[26rem]">
            {candidate.image ? (
              <img
                src={candidate.image}
                alt={`${candidate.fullName} portrait`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#0266FC] text-5xl font-extrabold text-white">
                {initials || "CN"}
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent"
            />

            {isUnverified && (
              <div className="absolute right-4 top-4 z-20">
                <CandidateEditMenu
                  candidateName={candidate.fullName}
                  requestEditHref={makeEditHref()}
                  variant="inline"
                  buttonLabel="Edit"
                  menuItems={editMenuItems}
                />
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 space-y-1">
              <p className="text-xs sm:text-sm font-medium text-white/90">
                {partyAbbr}
                <span aria-hidden="true" className="mx-1.5 text-white/60">
                  ·
                </span>
                {candidate.position}
                <span aria-hidden="true" className="mx-1.5 text-white/60">
                  ·
                </span>
                {candidate.electionCycle}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl md:text-3xl leading-tight">
                  {candidate.fullName}
                </h1>
                <VerificationBadge
                  verification={candidate.verification}
                  tone="dark"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Endorsement Status & Share/Recommend Cards */}
        <EndorsementAction
          candidate={candidate}
          initialEndorsementStatus={userEndorsementStatus}
          isAuthenticated={Boolean(user)}
          referralCode={user?.referralCode}
          sharerName={user?.name}
        />

        {socialEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-xs">
            {socialEntries.map((entry) => (
              <a
                key={entry.label}
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#0266FC] hover:underline"
              >
                <Globe className="h-3.5 w-3.5" />
                {entry.label}
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}

        {/* Campaign Statement, Biography, Manifesto */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#0266FC]">
                  Campaign Statement
                </h2>
                {isUnverified && (
                  <CandidateEditMenu
                    candidateName={candidate.fullName}
                    requestEditHref={makeEditHref("Campaign Statement")}
                    variant="inline"
                    buttonLabel="Edit"
                    menuItems={[
                      {
                        label: "Edit Campaign Statement",
                        href: makeEditHref("Campaign Statement"),
                      },
                      {
                        label: "Edit Profile Details",
                        href: makeEditHref("Profile Details"),
                      },
                    ]}
                  />
                )}
              </div>
              <p
                className={`text-sm leading-relaxed whitespace-pre-line ${
                  candidate.campaignStatement
                    ? "text-slate-700"
                    : "text-slate-500 italic"
                }`}
              >
                {candidate.campaignStatement ||
                  "Campaign statement pending candidate update."}
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#0266FC]">
                  Biography &amp; Public Record
                </h2>
                {isUnverified && (
                  <CandidateEditMenu
                    candidateName={candidate.fullName}
                    requestEditHref={makeEditHref("Biography & Public Record")}
                    variant="inline"
                    buttonLabel="Edit"
                    menuItems={[
                      {
                        label: "Edit Biography",
                        href: makeEditHref("Biography & Public Record"),
                      },
                      {
                        label: "Edit Qualifications",
                        href: makeEditHref("Qualifications"),
                      },
                    ]}
                  />
                )}
              </div>
              <p
                className={`text-sm leading-relaxed whitespace-pre-line ${
                  candidate.bio ? "text-slate-700" : "text-slate-500 italic"
                }`}
              >
                {candidate.bio || "Biography details pending candidate update."}
              </p>
            </section>

            {candidate.manifesto && (
              <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-[#0266FC]">
                    Manifesto &amp; Policy Priorities
                  </h2>
                  {isUnverified && (
                    <CandidateEditMenu
                      candidateName={candidate.fullName}
                      requestEditHref={makeEditHref(
                        "Manifesto & Policy Priorities"
                      )}
                      variant="inline"
                      buttonLabel="Edit"
                      menuItems={[
                        {
                          label: "Edit Manifesto",
                          href: makeEditHref("Manifesto & Policy Priorities"),
                        },
                      ]}
                    />
                  )}
                </div>
                <div className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                  {candidate.manifesto}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-sm font-semibold text-[#0266FC]">
                Candidacy Details
              </h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Political Party</dt>
                  <dd className="font-medium text-slate-800">
                    {candidate.party
                      ? `${candidate.party.name} (${candidate.party.abbreviation})`
                      : "Independent"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Office Contested</dt>
                  <dd className="font-medium text-slate-800">
                    {candidate.position}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">State</dt>
                  <dd className="font-medium text-slate-800">
                    {candidate.state}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Constituency</dt>
                  <dd className="font-medium text-slate-800">
                    {candidate.constituency}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Election Cycle</dt>
                  <dd className="font-medium text-slate-800">
                    {candidate.electionCycle}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        {/* Published Campaign Content */}
        <section className="mt-10 space-y-4">
          <h2 className="text-xl font-bold text-[#0266FC]">
            Official Campaign Updates &amp; Materials
          </h2>
          <CandidateContentGallery
            candidate={candidate}
            contents={contents}
            referralCode={user?.referralCode}
          />
        </section>

        {/* Similar Candidates (4 random cards) */}
        {similarCandidates.length > 0 && (
          <section
            aria-labelledby="similar-candidates-heading"
            className="mt-12 space-y-5"
          >
            <div className="flex items-center justify-between gap-4">
              <h2
                id="similar-candidates-heading"
                className="text-xl font-bold text-[#0266FC]"
              >
                Similar Candidates
              </h2>
              <Link
                href="/candidates"
                className="text-sm font-semibold text-[#0266FC] hover:underline whitespace-nowrap"
              >
                View Full Directory
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {similarCandidates.map((similar) => (
                <CandidateCard key={similar.id} candidate={similar} />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
