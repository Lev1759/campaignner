"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  RefreshCw,
  Share2,
  ShieldCheck,
  ThumbsUp,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ElectionCountdown } from "@/components/shared/ElectionCountdown";
import type { PlatformStatsDTO } from "@/types";
import type {
  CivicChartDataDTO,
  TopEndorsedCandidateDTO,
} from "@/services/candidateService";

interface PublicAnalyticsClientProps {
  initialStats: PlatformStatsDTO;
  initialTopCandidates: TopEndorsedCandidateDTO[];
  initialChartData: CivicChartDataDTO;
  initialUpdatedAt: string;
}

function shortCandidateLabel(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return fullName.slice(0, 12);
  const first = parts[0];
  const last = parts[parts.length - 1];
  const combined = `${first} ${last[0]}.`;
  return combined.length > 14 ? `${first.slice(0, 11)}.` : combined;
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
}

function CivicChartTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: string;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      {label ? (
        <p className="mb-1.5 text-xs font-bold text-slate-900">{label}</p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name ?? "metric"}-${idx}`}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color || "#0266FC" }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {Number(entry.value ?? 0).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PublicAnalyticsClient({
  initialStats,
  initialTopCandidates,
  initialChartData,
  initialUpdatedAt,
}: PublicAnalyticsClientProps) {
  const [stats, setStats] = useState<PlatformStatsDTO>(initialStats);
  const [topCandidates, setTopCandidates] =
    useState<TopEndorsedCandidateDTO[]>(initialTopCandidates);
  const [chartData, setChartData] =
    useState<CivicChartDataDTO>(initialChartData);
  const [updatedAt, setUpdatedAt] = useState<string>(initialUpdatedAt);
  const [refreshing, setRefreshing] = useState(false);
  const [chartsReady, setChartsReady] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setChartsReady(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  async function fetchSnapshot() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/analytics/civic-live", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = (await res.json()) as {
        success: boolean;
        data?: {
          stats: PlatformStatsDTO;
          topCandidates: TopEndorsedCandidateDTO[];
          chartData?: CivicChartDataDTO;
          updatedAt: string;
        };
      };
      if (json.success && json.data) {
        setStats(json.data.stats);
        setTopCandidates(json.data.topCandidates);
        if (json.data.chartData) setChartData(json.data.chartData);
        setUpdatedAt(json.data.updatedAt);
      }
    } catch {
      // Keep last known snapshot on transient error
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let active = true;
    const eventSource = new EventSource("/api/analytics/civic-live/stream");

    const handleCivic = (event: MessageEvent<string>) => {
      if (!active) return;
      try {
        const payload = JSON.parse(event.data) as {
          stats?: PlatformStatsDTO;
          topCandidates?: TopEndorsedCandidateDTO[];
          chartData?: CivicChartDataDTO;
          updatedAt?: string;
        };
        if (payload.stats) setStats(payload.stats);
        if (Array.isArray(payload.topCandidates)) {
          setTopCandidates(payload.topCandidates);
        }
        if (payload.chartData) setChartData(payload.chartData);
        if (payload.updatedAt) setUpdatedAt(payload.updatedAt);
      } catch {
        // Ignore malformed event payload
      }
    };

    const handleManualRefresh = () => {
      void fetchSnapshot();
    };

    eventSource.addEventListener("civic", handleCivic as EventListener);
    window.addEventListener("campaignner:refresh", handleManualRefresh);

    return () => {
      active = false;
      eventSource.removeEventListener("civic", handleCivic as EventListener);
      eventSource.close();
      window.removeEventListener("campaignner:refresh", handleManualRefresh);
    };
  }, []);

  const primaryMetrics = [
    {
      label: "Public Endorsements",
      value: stats.totalEndorsements,
      detail: "Active voluntary citizen endorsements",
      Icon: ThumbsUp,
    },
    {
      label: "Recorded Shares",
      value: stats.totalShares,
      detail: "Profile and campaign shares initiated",
      Icon: Share2,
    },
    {
      label: "Recommendations",
      value: stats.totalRecommendations,
      detail: "Peer-to-peer referral introductions",
      Icon: UserPlus,
    },
    {
      label: "Verified Candidates",
      value: stats.verifiedCandidates,
      detail: "Administratively reviewed profiles",
      Icon: ShieldCheck,
    },
    {
      label: "Listed Candidates",
      value: stats.totalCandidates,
      detail: "Approved public candidate profiles",
      Icon: Activity,
    },
    {
      label: "Active Citizens",
      value: stats.totalCitizens,
      detail: "Registered Campaignner accounts",
      Icon: Users,
    },
  ];

  const candidateChartRows = topCandidates.map((candidate) => ({
    name: shortCandidateLabel(candidate.fullName),
    fullName: candidate.fullName,
    party: candidate.partyAbbreviation,
    Endorsements: candidate.endorsementCount,
    Shares: candidate.shareCount,
  }));

  const hasTrendActivity = chartData.dailyTrend.some(
    (d) => d.endorsements > 0 || d.shares > 0 || d.recommendations > 0
  );

  const hasCandidateEngagement = candidateChartRows.some(
    (c) => c.Endorsements > 0 || c.Shares > 0
  );

  const partyRows = chartData.partyBreakdown.map((party) => ({
    abbreviation: party.abbreviation,
    name: party.name,
    Candidates: party.candidateCount,
    Endorsements: party.endorsementCount,
  }));

  const formattedUpdated = new Date(updatedAt).toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="space-y-8">
      {/* Live Civic Activity Header + KPI Cards with Icons */}
      <section aria-labelledby="civic-live-heading" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E3F2FD] text-[#0266FC]">
              <BarChart3 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#0266FC]">
                Live Civic Activity
              </p>
              <h1
                id="civic-live-heading"
                className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl text-balance"
              >
                Real-time participation across Campaignner
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
                Computed directly from live database records and updated as
                endorsements, shares, recommendations, and candidate profiles
                change.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Updated {formattedUpdated}
            </span>
            <button
              type="button"
              onClick={fetchSnapshot}
              disabled={refreshing}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2 text-xs font-semibold text-[#0266FC] transition-colors hover:bg-[#0266FC]/5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3">
          {primaryMetrics.map(({ label, value, detail, Icon }) => (
            <div
              key={label}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 transition-colors hover:border-[#0266FC]/30"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-2xl font-bold tracking-tight text-[#0266FC] tabular-nums sm:text-4xl">
                  {value.toLocaleString()}
                </p>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FD] text-[#0266FC]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-xs font-semibold text-slate-900 sm:text-sm">
                  {label}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                  {detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2027 Election Countdown below Live Civic Activity */}
      <ElectionCountdown variant="onLight" />

      {/* Graphical Insights Grid */}
      <section aria-labelledby="charts-heading" className="space-y-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FD] text-[#0266FC]">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="charts-heading"
              className="text-lg font-bold text-slate-900 sm:text-xl"
            >
              Civic Activity Visualized
            </h2>
            <p className="text-xs text-slate-500">
              Live trends, candidate momentum, and political party representation
            </p>
          </div>
        </div>

        {/* 7-Day Activity Trend */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                7-Day Civic Activity Trend
              </h3>
              <p className="text-xs text-slate-500">
                Daily active endorsements, shares, and peer recommendations (UTC)
              </p>
            </div>
          </div>

          <div className="h-72 w-full sm:h-80">
            {!chartsReady ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
            ) : !hasTrendActivity ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                <TrendingUp
                  className="h-8 w-8 text-slate-300"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  No activity recorded in the last 7 days
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  As citizens endorse, share, and recommend candidates, daily
                  trends appear here automatically.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData.dailyTrend}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="fillEndorsements" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0266FC" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0266FC" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillShares" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CivicChartTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="endorsements"
                    name="Endorsements"
                    stroke="#0266FC"
                    strokeWidth={2.5}
                    fill="url(#fillEndorsements)"
                    activeDot={{ r: 5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="shares"
                    name="Shares"
                    stroke="#0EA5E9"
                    strokeWidth={2}
                    fill="url(#fillShares)"
                  />
                  <Area
                    type="monotone"
                    dataKey="recommendations"
                    name="Recommendations"
                    stroke="#64748b"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Two-column Candidate Comparison + Party Representation */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Top Candidates Comparison */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Endorsements vs Shares
                </h3>
                <p className="text-xs text-slate-500">
                  Comparing engagement across top listed candidates
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FD] text-[#0266FC]">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <div className="h-72 w-full">
              {!chartsReady ? (
                <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
              ) : !hasCandidateEngagement ? (
                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                  <Award className="h-8 w-8 text-slate-300" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    Waiting for candidate engagement
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Endorsements and shares will populate this comparison chart.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={candidateChartRows}
                    margin={{ top: 8, right: 8, left: -16, bottom: 16 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "#475569" }}
                      axisLine={{ stroke: "#e2e8f0" }}
                      tickLine={false}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CivicChartTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
                    />
                    <Bar
                      dataKey="Endorsements"
                      fill="#0266FC"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="Shares"
                      fill="#38BDF8"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Party Representation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Party Representation
                </h3>
                <p className="text-xs text-slate-500">
                  Approved candidates and endorsements by party
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FD] text-[#0266FC]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <div className="h-72 w-full">
              {!chartsReady ? (
                <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
              ) : partyRows.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                  <Building2
                    className="h-8 w-8 text-slate-300"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    No party breakdown available yet
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={partyRows}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={{ stroke: "#e2e8f0" }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="abbreviation"
                      width={52}
                      tick={{ fontSize: 12, fontWeight: 600, fill: "#0f172a" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CivicChartTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                    />
                    <Bar
                      dataKey="Endorsements"
                      fill="#0266FC"
                      radius={[0, 6, 6, 0]}
                      maxBarSize={18}
                    />
                    <Bar
                      dataKey="Candidates"
                      fill="#94a3b8"
                      radius={[0, 6, 6, 0]}
                      maxBarSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Top Endorsed Candidates Leaderboard */}
      <section
        aria-labelledby="top-candidates-heading"
        className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FD] text-[#0266FC]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="top-candidates-heading"
                className="text-base font-bold text-[#0266FC] sm:text-lg"
              >
                Top Endorsed Candidates
              </h2>
              <p className="text-xs text-slate-500">
                Ranked by active voluntary endorsements recorded on Campaignner
              </p>
            </div>
          </div>
          <Link
            href="/candidates"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0266FC] hover:underline whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {topCandidates.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No candidate activity recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {topCandidates.map((candidate, idx) => {
              const initials = candidate.fullName
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join("");

              return (
                <li key={candidate.id}>
                  <Link
                    href={`/candidates/${candidate.slug}`}
                    className="flex min-h-[60px] items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50 sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="w-5 shrink-0 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                        {idx + 1}
                      </span>
                      {candidate.image ? (
                        <img
                          src={candidate.image}
                          alt={candidate.fullName}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover object-top"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E3F2FD] text-xs font-bold text-[#0266FC]">
                          {initials || "CN"}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {candidate.fullName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {candidate.partyAbbreviation}
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          {candidate.position}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-5 text-right">
                      <div className="hidden sm:block">
                        <p className="font-mono text-sm font-semibold text-slate-700 tabular-nums">
                          {candidate.shareCount.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {candidate.shareCount === 1 ? "share" : "shares"}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-sm font-bold text-[#0266FC] tabular-nums">
                          {candidate.endorsementCount.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {candidate.endorsementCount === 1
                            ? "endorsement"
                            : "endorsements"}
                        </p>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
