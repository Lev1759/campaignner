"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Eye,
  Globe,
  RefreshCw,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AdminOverviewSnapshot } from "@/services/trafficService";

interface AdminOverviewClientProps {
  initialSnapshot: AdminOverviewSnapshot;
}

interface TrafficPulse {
  id: string;
  path: string;
  referrerHost: string;
  deviceType: string;
  browser: string;
  country: string | null;
  createdAt: string;
}

export function AdminOverviewClient({
  initialSnapshot,
}: AdminOverviewClientProps) {
  const [snapshot, setSnapshot] = useState<AdminOverviewSnapshot>(initialSnapshot);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const source = new EventSource(
      "/api/admin/analytics/stream?scope=overview"
    );

    const handleSnapshot = (event: MessageEvent) => {
      try {
        const next = JSON.parse(event.data) as AdminOverviewSnapshot;
        if (next?.metrics && next?.traffic24h) {
          setSnapshot(next);
        }
      } catch {
        // Ignore malformed event
      }
    };

    const handlePulse = (event: MessageEvent) => {
      try {
        const pulse = JSON.parse(event.data) as TrafficPulse;
        if (!pulse?.id) return;
        setSnapshot((prev) => {
          if (prev.traffic24h.recentEvents.some((e) => e.id === pulse.id)) {
            return prev;
          }
          const updatedEvents = [pulse, ...prev.traffic24h.recentEvents].slice(
            0,
            20
          );
          return {
            ...prev,
            generatedAt: pulse.createdAt,
            metrics: {
              ...prev.metrics,
              totalPageViews24h: prev.metrics.totalPageViews24h + 1,
            },
            traffic24h: {
              ...prev.traffic24h,
              totals: {
                ...prev.traffic24h.totals,
                pageViews: prev.traffic24h.totals.pageViews + 1,
                viewsLastHour: prev.traffic24h.totals.viewsLastHour + 1,
              },
              recentEvents: updatedEvents,
            },
          };
        });
      } catch {
        // Ignore malformed pulse
      }
    };

    source.addEventListener("snapshot", handleSnapshot);
    source.addEventListener("pulse", handlePulse);

    return () => {
      source.removeEventListener("snapshot", handleSnapshot);
      source.removeEventListener("pulse", handlePulse);
      source.close();
    };
  }, []);

  async function handleManualRefresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = (await res.json()) as {
        success: boolean;
        data?: AdminOverviewSnapshot;
      };
      if (res.ok && json.success && json.data) {
        setSnapshot(json.data);
      }
    } finally {
      setRefreshing(false);
    }
  }

  const { metrics, recentAuditLogs, traffic24h } = snapshot;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
            Administrative Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time traffic analytics, platform governance, and candidate
            verification metrics.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0266FC] transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#0266FC] ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
          <a
            href="/api/admin/reports/csv"
            className="inline-flex items-center gap-2 rounded-3xl bg-[#0266FC] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0152CC] whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 text-white" />
            Export CSV Report
          </a>
        </div>
      </div>

      {/* Real-time Traffic Highlights */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Active Visitors (5m)
            </p>
            <Globe className="h-4 w-4 text-[#0266FC]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.activeVisitorsNow.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Updated {new Date(snapshot.generatedAt).toLocaleTimeString("en-NG")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Page Views (24h)
            </p>
            <Eye className="h-4 w-4 text-[#0266FC]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.totalPageViews24h.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {traffic24h.totals.viewsLastHour.toLocaleString()} in the last hour
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Unique Visitors (24h)
            </p>
            <Users className="h-4 w-4 text-[#0266FC]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.uniqueVisitors24h.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {traffic24h.totals.avgPagesPerVisitor} pages per visitor avg
          </p>
        </div>
      </div>

      {/* Live 24h Traffic Chart + Recent Visits */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#0266FC]">
                24-Hour Traffic Trend
              </h2>
              <p className="text-xs text-slate-500">
                Hourly page views and unique visitor sessions (UTC)
              </p>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-semibold text-[#0266FC] hover:underline whitespace-nowrap"
            >
              Full Traffic Report
            </Link>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={traffic24h.timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                  minTickGap={24}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="views"
                  name="Page Views"
                  stroke="#0266FC"
                  fill="#E3F2FD"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="visitors"
                  name="Unique Visitors"
                  stroke="#0152CC"
                  fill="#DBEAFE"
                  fillOpacity={0.35}
                  strokeWidth={1.75}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-[#0266FC]">
              Recent Page Visits
            </h2>
            <p className="text-xs text-slate-500">
              Latest public visits recorded in real time
            </p>
          </div>
          {traffic24h.recentEvents.length === 0 ? (
            <div className="flex-1 p-8 text-center text-sm text-slate-500">
              No public visits recorded yet. Open any page to see live events
              appear here.
            </div>
          ) : (
            <div className="overflow-y-auto max-h-72 divide-y divide-slate-100">
              {traffic24h.recentEvents.slice(0, 12).map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-xs hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-[#0266FC] truncate">
                      {evt.path}
                    </p>
                    <p className="text-slate-500 truncate">
                      {evt.referrerHost} · {evt.deviceType} · {evt.browser}
                      {evt.country ? ` · ${evt.country}` : ""}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {new Date(evt.createdAt).toLocaleTimeString("en-NG", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Platform Governance Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Registered Accounts
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.totalUsers.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Approved Candidates
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.approvedCandidates.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Pending Enrolment Reviews
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.pendingApplications.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Active Public Endorsements
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.activeEndorsements.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Recorded Shares</p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.recordedShares.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Recommendation Visits
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {metrics.recommendationVisits.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/admin/candidate-requests"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-[#0266FC] transition-colors"
        >
          <p className="text-sm font-semibold text-[#0266FC]">
            Review Candidate Requests
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Verify documents, approve candidates, or request additional
            details.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#0266FC]">
            Open Queue <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
        <Link
          href="/admin/candidates"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-[#0266FC] transition-colors"
        >
          <p className="text-sm font-semibold text-[#0266FC]">
            Candidate Directory Controls
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Add verified candidates, toggle verification badges, or feature
            profiles.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#0266FC]">
            Manage Candidates <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
        <Link
          href="/admin/analytics"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-[#0266FC] transition-colors"
        >
          <p className="text-sm font-semibold text-[#0266FC]">
            Platform Analytics
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Inspect time-filtered traffic, top pages, endorsement, and referral
            charts.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#0266FC]">
            View Analytics <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>

      {/* Audit Events */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-[#0266FC]">
            Recent Governance Audit Events
          </h2>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-medium text-[#0266FC] hover:underline"
          >
            View All Logs
          </Link>
        </div>
        {recentAuditLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No administrative audit events recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAuditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0266FC]">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {log.actorEmail} ({log.actorRole})
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {log.targetType} ·{" "}
                      <span className="font-mono">
                        {log.targetId.slice(0, 8)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(log.timestamp).toLocaleString("en-NG")}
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
