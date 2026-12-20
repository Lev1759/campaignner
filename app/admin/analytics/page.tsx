import { AdminAnalyticsClient } from "@/components/admin/AdminAnalyticsClient";

export const dynamic = "force-dynamic";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Platform Analytics &amp; Reporting
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Evaluate civic participation, endorsement activity, share channels,
          and referral attribution over customizable date ranges.
        </p>
      </div>

      <AdminAnalyticsClient />
    </div>
  );
}
