import Link from "next/link";
import mongoose from "mongoose";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Endorsement, Referral, Share } from "@/models";

export const dynamic = "force-dynamic";

export default async function CitizenDashboardOverviewPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  let endorsedCount = 0;
  let shareCount = 0;
  let referralVisits = 0;
  let attributedRegistrations = 0;

  if (isMongoConfigured()) {
    await connectToDatabase();
    const uId = new mongoose.Types.ObjectId(user.id);
    const [eCount, sCount, rVisits, rConv] = await Promise.all([
      Endorsement.countDocuments({ userId: uId, status: "active" }),
      Share.countDocuments({ userId: uId }),
      Referral.countDocuments({ referrerId: uId }),
      Referral.countDocuments({
        referrerId: uId,
        registrationStatus: "registered",
      }),
    ]);
    endorsedCount = eCount;
    shareCount = sCount;
    referralVisits = rVisits;
    attributedRegistrations = rConv;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your public endorsements, campaign shares, and peer-to-peer
            recommendations.
          </p>
        </div>
        <Link
          href="/candidates"
          className="inline-flex items-center gap-2 rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0152CC] whitespace-nowrap shrink-0"
        >
          Explore Candidates
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Citizen KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Active Endorsements
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {endorsedCount.toLocaleString()}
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
            Attributed Registrations
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {attributedRegistrations.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#0266FC]">
            Personal Recommendation Code
          </h2>
          <p className="text-sm text-slate-600">
            Share your unique link to introduce candidates to friends and
            community members. Referrals never expose anyone&apos;s political
            choices.
          </p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm font-semibold text-[#0266FC]">
            {user.referralCode}
          </div>
          <Link
            href="/dashboard/recommendations"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0266FC] hover:underline"
          >
            Manage recommendation links
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#0266FC]">
            Endorsement &amp; Privacy Controls
          </h2>
          <p className="text-sm text-slate-600">
            Endorsements on Campaignner are voluntary public expressions of
            support, not ballots. You can withdraw any endorsement or request
            account deletion at any time.
          </p>
          <div className="flex flex-wrap gap-4 pt-1">
            <Link
              href="/dashboard/endorsements"
              className="text-sm font-medium text-[#0266FC] hover:underline"
            >
              View Endorsements
            </Link>
            <Link
              href="/dashboard/settings"
              className="text-sm font-medium text-[#0266FC] hover:underline"
            >
              Account Settings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
