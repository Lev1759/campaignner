"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface CandidateAnalyticsClientProps {
  summary: {
    totalEndorsements: number;
    uniqueActiveEndorsers: number;
    recordedShares: number;
    recommendationVisits: number;
    attributedRegistrations: number;
    publishedContentCount: number;
  };
  endorsementTrends: Array<{ date: string; endorsements: number }>;
  shareBreakdown: Array<{ platform: string; shares: number }>;
  contentPerformance: Array<{
    id: string;
    title: string;
    contentType: string;
    status: string;
    shareCount: number;
    publishedAt: string | null;
  }>;
}

export function CandidateAnalyticsClient({
  summary,
  endorsementTrends,
  shareBreakdown,
  contentPerformance,
}: CandidateAnalyticsClientProps) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Active Public Endorsements
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {summary.uniqueActiveEndorsers.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Recorded Shares Across Platforms
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {summary.recordedShares.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Recommendation Visits / Sign-Ups
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {summary.recommendationVisits.toLocaleString()} /{" "}
            {summary.attributedRegistrations.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-[#0266FC]">
            30-Day Endorsement Trend
          </h2>
          {endorsementTrends.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-500 py-12">
              No endorsement activity recorded in the last 30 days.
            </p>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={endorsementTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="endorsements"
                    stroke="#0266FC"
                    fill="#E3F2FD"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-[#0266FC]">
            Share Channel Distribution
          </h2>
          {shareBreakdown.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-500 py-12">
              No share activity recorded yet.
            </p>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shareBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="shares" fill="#0266FC" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-[#0266FC]">
            Campaign Content Performance
          </h2>
        </div>
        {contentPerformance.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No campaign materials uploaded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Recorded Shares</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {contentPerformance.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-[#0266FC]">
                      {item.title}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600">
                      {item.contentType}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600">
                      {item.status}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums">
                      {item.shareCount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
