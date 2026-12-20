"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, RefreshCw } from "lucide-react";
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
import type { TrafficSummaryPayload } from "@/services/trafficService";

interface AnalyticsPayload {
  range: { start: string; end: string };
  users: {
    totalActive: number;
    daily: Array<{ date: string; count: number }>;
    weekly: Array<{ week: string; count: number }>;
    monthly: Array<{ month: string; count: number }>;
  };
  applications: {
    received: number;
    approved: number;
    rejected: number;
    pending: number;
    additionalInfoRequired: number;
  };
  endorsements: {
    totalActive: number;
    uniqueEndorsers: number;
    daily: Array<{ date: string; count: number }>;
    monthly: Array<{ month: string; count: number }>;
  };
  sharing: {
    totalShares: number;
    byPlatform: Array<{ platform: string; count: number }>;
    profileShares: number;
    contentShares: number;
  };
  recommendations: {
    visits: number;
    attributedRegistrations: number;
    conversionRate: number;
  };
}

const RANGE_OPTIONS = [
  { value: "1h", label: "Last Hour" },
  { value: "24h", label: "24 Hours" },
  { value: "today", label: "Today" },
  { value: "7d", label: "7 Days" },
  { value: "30d", label: "30 Days" },
  { value: "90d", label: "90 Days" },
  { value: "year", label: "This Year" },
  { value: "custom", label: "Custom" },
];

export function AdminAnalyticsClient() {
  const [range, setRange] = useState("24h");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [traffic, setTraffic] = useState<TrafficSummaryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const buildParams = () => {
    const params = new URLSearchParams({ range });
    if (range === "custom" && customStart) params.set("start", customStart);
    if (range === "custom" && customEnd) params.set("end", customEnd);
    return params;
  };

  async function fetchEngagement() {
    const params = buildParams();
    const apiRange = range === "1h" || range === "24h" ? "today" : range;
    params.set("range", apiRange);
    const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
      cache: "no-store",
    });
    const json = (await res.json()) as {
      success: boolean;
      data?: AnalyticsPayload;
    };
    if (res.ok && json.success && json.data) {
      setData(json.data);
    }
  }

  async function fetchTraffic() {
    const params = buildParams();
    const res = await fetch(`/api/admin/traffic?${params.toString()}`, {
      cache: "no-store",
    });
    const json = (await res.json()) as {
      success: boolean;
      data?: TrafficSummaryPayload;
    };
    if (res.ok && json.success && json.data) {
      setTraffic(json.data);
    }
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ range });
    if (range === "custom" && customStart) params.set("start", customStart);
    if (range === "custom" && customEnd) params.set("end", customEnd);

    const engParams = new URLSearchParams(params);
    if (range === "1h" || range === "24h") {
      engParams.set("range", "today");
    }

    Promise.all([
      fetch(`/api/admin/analytics?${engParams.toString()}`, {
        cache: "no-store",
      }).then((r) => r.json() as Promise<{ success: boolean; data?: AnalyticsPayload }>),
      fetch(`/api/admin/traffic?${params.toString()}`, {
        cache: "no-store",
      }).then((r) => r.json() as Promise<{ success: boolean; data?: TrafficSummaryPayload }>),
    ])
      .then(([engJson, trafJson]) => {
        if (!active) return;
        if (engJson.success && engJson.data) setData(engJson.data);
        if (trafJson.success && trafJson.data) setTraffic(trafJson.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const streamParams = new URLSearchParams(params);
    streamParams.set("scope", "traffic");
    const source = new EventSource(
      `/api/admin/analytics/stream?${streamParams.toString()}`
    );

    const onSnapshot = (event: MessageEvent) => {
      if (!active) return;
      try {
        const payload = JSON.parse(event.data) as TrafficSummaryPayload;
        if (payload?.totals && Array.isArray(payload.timeline)) {
          setTraffic(payload);
        }
      } catch {
        // Ignore malformed event
      }
    };

    const onPulse = (event: MessageEvent) => {
      if (!active) return;
      try {
        const pulse = JSON.parse(event.data) as TrafficSummaryPayload["recentEvents"][number];
        if (!pulse?.id) return;
        setTraffic((prev) => {
          if (!prev || prev.recentEvents.some((e) => e.id === pulse.id)) {
            return prev;
          }
          return {
            ...prev,
            generatedAt: pulse.createdAt,
            totals: {
              ...prev.totals,
              pageViews: prev.totals.pageViews + 1,
              viewsLastHour: prev.totals.viewsLastHour + 1,
            },
            recentEvents: [pulse, ...prev.recentEvents].slice(0, 20),
          };
        });
      } catch {
        // Ignore malformed event
      }
    };

    source.addEventListener("snapshot", onSnapshot);
    source.addEventListener("pulse", onPulse);

    return () => {
      active = false;
      source.removeEventListener("snapshot", onSnapshot);
      source.removeEventListener("pulse", onPulse);
      source.close();
    };
  }, [range, customStart, customEnd]);

  async function handleManualRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([fetchEngagement(), fetchTraffic()]);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`rounded-3xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                range === opt.value
                  ? "bg-[#0266FC] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
          {range === "custom" && (
            <div className="flex flex-wrap items-center gap-2 ml-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
              />
              <span className="text-xs text-slate-500">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-3xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0266FC] hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#0266FC] ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
          <a
            href="/api/admin/reports/csv"
            className="inline-flex items-center gap-1.5 rounded-3xl bg-[#0266FC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0152CC] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-white" />
            Export CSV
          </a>
        </div>
      </div>

      {loading && !traffic && !data ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading platform and traffic analytics...
        </div>
      ) : (
        <>
          {traffic && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold text-[#0266FC]">
                  Real-Time Traffic Analytics
                </h2>
                <p className="text-xs text-slate-500">
                  Last synced{" "}
                  {new Date(traffic.generatedAt).toLocaleTimeString("en-NG")}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Active Visitors (5m)
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {traffic.totals.activeVisitorsNow.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Page Views (Period)
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {traffic.totals.pageViews.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {traffic.totals.viewsLastHour.toLocaleString()} in last hour
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Unique Visitors
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {traffic.totals.uniqueVisitors.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Pages / Visitor
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {traffic.totals.avgPagesPerVisitor}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-semibold text-[#0266FC]">
                  Traffic Over Time (UTC)
                </h3>
                {traffic.timeline.length === 0 ? (
                  <p className="py-16 text-center text-sm text-slate-500">
                    No traffic recorded in this time window.
                  </p>
                ) : (
                  <div className="mt-4 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={traffic.timeline}>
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
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="border-b border-slate-200 px-5 py-4">
                    <h3 className="text-base font-semibold text-[#0266FC]">
                      Top Pages
                    </h3>
                  </div>
                  {traffic.topPages.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                      No page visits recorded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-100 text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="px-4 py-2.5">Path</th>
                            <th className="px-4 py-2.5 text-right">Views</th>
                            <th className="px-4 py-2.5 text-right">Unique</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {traffic.topPages.map((p) => (
                            <tr key={p.path} className="hover:bg-slate-50/70">
                              <td className="px-4 py-2.5 font-mono text-xs text-[#0266FC]">
                                {p.path}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-slate-800 tabular-nums">
                                {p.views.toLocaleString()}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-500 tabular-nums">
                                {p.uniqueVisitors.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    Traffic Sources
                  </h3>
                  {traffic.referrers.length === 0 ? (
                    <p className="py-12 text-center text-sm text-slate-500">
                      No referrer data recorded yet.
                    </p>
                  ) : (
                    <div className="mt-4 h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={traffic.referrers}
                          layout="vertical"
                          margin={{ left: 16 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                            tick={{ fontSize: 11 }}
                          />
                          <YAxis
                            type="category"
                            dataKey="source"
                            width={100}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip />
                          <Bar
                            dataKey="views"
                            name="Visits"
                            fill="#0266FC"
                            radius={[0, 4, 4, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    Devices
                  </h3>
                  {traffic.devices.length === 0 ? (
                    <p className="text-sm text-slate-500">No device data yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {traffic.devices.map((d) => (
                        <div key={d.device} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium capitalize text-slate-700">
                              {d.device}
                            </span>
                            <span className="font-mono text-slate-500 tabular-nums">
                              {d.count} ({d.percentage}%)
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0266FC]"
                              style={{ width: `${Math.min(100, d.percentage)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    Browsers
                  </h3>
                  {traffic.browsers.length === 0 ? (
                    <p className="text-sm text-slate-500">No browser data yet.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100 text-xs">
                      {traffic.browsers.map((b) => (
                        <li
                          key={b.browser}
                          className="flex items-center justify-between py-2"
                        >
                          <span className="font-medium text-slate-700">
                            {b.browser}
                          </span>
                          <span className="font-mono font-semibold text-[#0266FC] tabular-nums">
                            {b.count.toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    Top Candidate Pages
                  </h3>
                  {traffic.topCandidates.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No candidate profile views yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100 text-xs">
                      {traffic.topCandidates.map((c) => (
                        <li
                          key={c.slug}
                          className="flex items-center justify-between gap-2 py-2"
                        >
                          <Link
                            href={`/candidates/${c.slug}`}
                            className="font-mono text-[#0266FC] hover:underline truncate"
                          >
                            {c.slug}
                          </Link>
                          <span className="font-mono font-semibold text-slate-700 tabular-nums shrink-0">
                            {c.views.toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    Recent Traffic Events
                  </h3>
                </div>
                {traffic.recentEvents.length === 0 ? (
                  <p className="p-8 text-center text-sm text-slate-500">
                    Waiting for incoming visitor events.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                      <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="px-4 py-3">Page</th>
                          <th className="px-4 py-3">Source</th>
                          <th className="px-4 py-3">Device</th>
                          <th className="px-4 py-3">Browser</th>
                          <th className="px-4 py-3">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {traffic.recentEvents.map((evt) => (
                          <tr key={evt.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-2.5 font-mono text-xs font-semibold text-[#0266FC]">
                              {evt.path}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-slate-600">
                              {evt.referrerHost}
                            </td>
                            <td className="px-4 py-2.5 text-xs capitalize text-slate-600">
                              {evt.deviceType}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-slate-600">
                              {evt.browser}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-500 tabular-nums">
                              {new Date(evt.createdAt).toLocaleString("en-NG")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {data && (
            <section className="space-y-6 pt-2 border-t border-slate-200">
              <h2 className="text-lg font-bold text-[#0266FC]">
                Engagement &amp; Referral Analytics
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Active Accounts
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {data.users.totalActive.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Endorsements (Period)
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {data.endorsements.totalActive.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {data.endorsements.uniqueEndorsers.toLocaleString()} unique
                    endorsers
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Shares (Period)
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {data.sharing.totalShares.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {data.sharing.profileShares} profile ·{" "}
                    {data.sharing.contentShares} material
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Referral Conversion
                  </p>
                  <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
                    {data.recommendations.conversionRate}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {data.recommendations.attributedRegistrations} of{" "}
                    {data.recommendations.visits} visits
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    Daily Endorsements
                  </h3>
                  {data.endorsements.daily.length === 0 ? (
                    <p className="py-16 text-center text-sm text-slate-500">
                      No endorsements recorded in this period.
                    </p>
                  ) : (
                    <div className="mt-4 h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.endorsements.daily}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Area
                            type="monotone"
                            dataKey="count"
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
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    Shares by External Channel
                  </h3>
                  {data.sharing.byPlatform.length === 0 ? (
                    <p className="py-16 text-center text-sm text-slate-500">
                      No share initiations recorded in this period.
                    </p>
                  ) : (
                    <div className="mt-4 h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.sharing.byPlatform}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar
                            dataKey="count"
                            fill="#0266FC"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-semibold text-[#0266FC] mb-4">
                  Candidate Enrolment Pipeline Breakdown
                </h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 text-sm">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Received</p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#0266FC]">
                      {data.applications.received}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Pending / Review</p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#0266FC]">
                      {data.applications.pending}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Info Requested</p>
                    <p className="mt-1 font-mono text-lg font-bold text-amber-700">
                      {data.applications.additionalInfoRequired}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Approved</p>
                    <p className="mt-1 font-mono text-lg font-bold text-emerald-700">
                      {data.applications.approved}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Rejected</p>
                    <p className="mt-1 font-mono text-lg font-bold text-red-700">
                      {data.applications.rejected}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
