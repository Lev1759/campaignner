"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { ElectionCountdown } from "@/components/shared/ElectionCountdown";
import type { PlatformStatsDTO } from "@/types";
import type { TopEndorsedCandidateDTO } from "@/services/candidateService";

interface PublicAnalyticsClientProps {
  initialStats: PlatformStatsDTO;
  initialTopCandidates: TopEndorsedCandidateDTO[];
  initialUpdatedAt: string;
}

export function PublicAnalyticsClient({
  initialStats,
  initialTopCandidates,
  initialUpdatedAt,
}: PublicAnalyticsClientProps) {
  const [stats, setStats] = useState<PlatformStatsDTO>(initialStats);
  const [topCandidates, setTopCandidates] =
    useState<TopEndorsedCandidateDTO[]>(initialTopCandidates);
  const [updatedAt, setUpdatedAt] = useState<string>(initialUpdatedAt);
  const [refreshing, setRefreshing] = useState(false);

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
          updatedAt: string;
        };
      };
      if (json.success && json.data) {
        setStats(json.data.stats);
        setTopCandidates(json.data.topCandidates);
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
          updatedAt?: string;
        };
        if (payload.stats) setStats(payload.stats);
        if (Array.isArray(payload.topCandidates)) {
          setTopCandidates(payload.topCandidates);
        }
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
    },
    {
      label: "Recorded Shares",
      value: stats.totalShares,
      detail: "Profile and campaign shares initiated",
    },
    {
      label: "Recommendations",
      value: stats.totalRecommendations,
      detail: "Peer-to-peer referral introductions",
    },
    {
      label: "Verified Candidates",
      value: stats.verifiedCandidates,
      detail: "Administratively reviewed profiles",
    },
    {
      label: "Listed Candidates",
      value: stats.totalCandidates,
      detail: "Approved public candidate profiles",
    },
    {
      label: "Active Citizens",
      value: stats.totalCitizens,
      detail: "Registered Campaignner accounts",
    },
  ];

  const formattedUpdated = new Date(updatedAt).toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="space-y-8">
      {/* Live Civic Activity Header + Metrics */}
      <section aria-labelledby="civic-live-heading" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
              Computed directly from database records and updated as
              endorsements, shares, and candidate profiles change.
            </p>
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
          {primaryMetrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
            >
              <p className="font-mono text-2xl font-bold tracking-tight text-[#0266FC] tabular-nums sm:text-4xl">
                {metric.value.toLocaleString()}
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-900 sm:text-sm">
                {metric.label}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2027 Election Countdown below Live Civic Activity */}
      <ElectionCountdown variant="onLight" />

      {/* Top Endorsed Candidates Leaderboard */}
      <section
        aria-labelledby="top-candidates-heading"
        className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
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

                    <div className="shrink-0 text-right">
                      <p className="font-mono text-sm font-bold text-[#0266FC] tabular-nums">
                        {candidate.endorsementCount.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {candidate.endorsementCount === 1
                          ? "endorsement"
                          : "endorsements"}
                      </p>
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
