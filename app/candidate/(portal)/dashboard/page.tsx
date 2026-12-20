import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { requireCandidateAccess } from "@/lib/auth/session";
import { CampaignContent, Endorsement, Referral, Share } from "@/models";
import { VerificationBadge } from "@/components/shared/VerificationBadge";

export const dynamic = "force-dynamic";

export default async function CandidateDashboardOverviewPage() {
  let candidate = null;
  try {
    const access = await requireCandidateAccess();
    candidate = access.candidate;
  } catch {
    candidate = null;
  }

  if (!candidate) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-3">
        <h1 className="text-xl font-bold text-[#0266FC]">
          No Candidate Profile Assigned
        </h1>
        <p className="text-sm text-slate-600">
          Your account has portal permissions, but no candidate profile is
          currently linked to this user.
        </p>
        <div className="flex gap-3 pt-2">
          <Link
            href="/candidate-enrolment"
            className="rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0152CC]"
          >
            Apply for Candidate Enrolment
          </Link>
          <Link
            href="/admin/candidates"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Manage in Admin Console
          </Link>
        </div>
      </div>
    );
  }

  const [activeEndorsements, shareCount, referralVisits, publishedContent] =
    await Promise.all([
      Endorsement.countDocuments({ candidateId: candidate._id, status: "active" }),
      Share.countDocuments({ candidateId: candidate._id }),
      Referral.countDocuments({ candidateId: candidate._id }),
      CampaignContent.countDocuments({
        candidateId: candidate._id,
        status: "published",
      }),
    ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
              {candidate.fullName}
            </h1>
            <VerificationBadge verification={candidate.verification} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {candidate.position} · {candidate.state} · {candidate.constituency} ·{" "}
            {candidate.electionCycle}
          </p>
        </div>
        <Link
          href={`/candidates/${candidate.slug}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0266FC] hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          View Public Profile
          <ArrowUpRight className="h-4 w-4 text-[#0266FC]" />
        </Link>
      </div>

      {candidate.publishingSuspended && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Publishing privileges for this campaign profile are currently
          suspended by platform administrators. Contact{" "}
          <span className="font-mono">support@campaignner.com</span> for review.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Public Endorsements
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {activeEndorsements.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Recorded Shares</p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {shareCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Recommendation Visits
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {referralVisits.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Published Materials
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {publishedContent.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Link
          href="/candidate/profile"
          className="rounded-xl border border-slate-200 bg-white p-6 hover:border-[#0266FC] transition-colors space-y-2"
        >
          <h2 className="text-base font-semibold text-[#0266FC]">
            Update Biography &amp; Manifesto
          </h2>
          <p className="text-sm text-slate-600">
            Edit your campaign statement, public biography, portrait photo, and
            policy priorities.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0266FC] pt-1">
            Edit Profile <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/candidate/content"
          className="rounded-xl border border-slate-200 bg-white p-6 hover:border-[#0266FC] transition-colors space-y-2"
        >
          <h2 className="text-base font-semibold text-[#0266FC]">
            Publish Campaign Materials
          </h2>
          <p className="text-sm text-slate-600">
            Upload verified campaign posters, manifesto briefs, photos, and
            video messages for supporters to share.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0266FC] pt-1">
            Manage Content <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/candidate/analytics"
          className="rounded-xl border border-slate-200 bg-white p-6 hover:border-[#0266FC] transition-colors space-y-2"
        >
          <h2 className="text-base font-semibold text-[#0266FC]">
            Campaign Analytics
          </h2>
          <p className="text-sm text-slate-600">
            Monitor endorsement growth, share breakdown by platform, and
            recommendation conversion trends.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0266FC] pt-1">
            View Analytics <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}
