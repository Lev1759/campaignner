"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CandidateCard } from "@/components/shared/CandidateCard";
import {
  NIGERIAN_STATE_NAMES,
  POLITICAL_POSITIONS,
} from "@/constants/nigeria";
import type { PublicCandidateDTO, PublicPartyDTO } from "@/types";

interface CandidateDirectoryClientProps {
  initialCandidates: PublicCandidateDTO[];
  initialTotal: number;
  initialTotalPages: number;
  parties: PublicPartyDTO[];
  electionCycles: string[];
}

export function CandidateDirectoryClient({
  initialCandidates,
  initialTotal,
  initialTotalPages,
  parties,
  electionCycles,
}: CandidateDirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [party, setParty] = useState(searchParams.get("party") || "all");
  const [state, setState] = useState(searchParams.get("state") || "all");
  const [constituency, setConstituency] = useState(
    searchParams.get("constituency") || ""
  );
  const [position, setPosition] = useState(
    searchParams.get("position") || "all"
  );
  const [electionCycle, setElectionCycle] = useState(
    searchParams.get("electionCycle") || "all"
  );
  const [verification, setVerification] = useState(
    searchParams.get("verification") || "all"
  );
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  const [candidates, setCandidates] =
    useState<PublicCandidateDTO[]>(initialCandidates);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);

  // Debounced server-side fetch whenever filters change
  useEffect(() => {
    const timer = setTimeout(async () => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (party !== "all") params.set("party", party);
      if (state !== "all") params.set("state", state);
      if (constituency.trim()) params.set("constituency", constituency.trim());
      if (position !== "all") params.set("position", position);
      if (electionCycle !== "all") params.set("electionCycle", electionCycle);
      if (verification !== "all") params.set("verification", verification);
      if (page > 1) params.set("page", String(page));

      const qs = params.toString();
      router.replace(qs ? `/candidates?${qs}` : "/candidates", {
        scroll: false,
      });

      setLoading(true);
      try {
        const res = await fetch(`/api/candidates?${qs}`);
        const json = (await res.json()) as {
          success: boolean;
          data?: {
            candidates: PublicCandidateDTO[];
            total: number;
            totalPages: number;
          };
        };
        if (json.success && json.data) {
          setCandidates(json.data.candidates);
          setTotal(json.data.total);
          setTotalPages(json.data.totalPages);
        }
      } catch {
        // Retain current state on transient failure
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [
    q,
    party,
    state,
    constituency,
    position,
    electionCycle,
    verification,
    page,
    router,
  ]);

  function resetFilters() {
    setQ("");
    setParty("all");
    setState("all");
    setConstituency("");
    setPosition("all");
    setElectionCycle("all");
    setVerification("all");
    setPage(1);
  }

  return (
    <div className="space-y-8">
      {/* Filter panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search candidate name or constituency..."
              aria-label="Search candidate name"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0266FC] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <span>Sorted alphabetically</span>
            <button
              type="button"
              onClick={resetFilters}
              className="ml-2 inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <select
            aria-label="Filter by political party"
            value={party}
            onChange={(e) => {
              setParty(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0266FC] focus:outline-none"
          >
            <option value="all">All Parties</option>
            {parties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.abbreviation} — {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by state"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0266FC] focus:outline-none"
          >
            <option value="all">All States</option>
            {NIGERIAN_STATE_NAMES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="text"
            aria-label="Filter by constituency"
            value={constituency}
            onChange={(e) => {
              setConstituency(e.target.value);
              setPage(1);
            }}
            placeholder="Constituency"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0266FC] focus:outline-none"
          />

          <select
            aria-label="Filter by political position"
            value={position}
            onChange={(e) => {
              setPosition(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0266FC] focus:outline-none"
          >
            <option value="all">All Positions</option>
            {POLITICAL_POSITIONS.map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by election cycle"
            value={electionCycle}
            onChange={(e) => {
              setElectionCycle(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0266FC] focus:outline-none"
          >
            <option value="all">All Election Cycles</option>
            {electionCycles.map((cycle) => (
              <option key={cycle} value={cycle}>
                {cycle}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by verification status"
            value={verification}
            onChange={(e) => {
              setVerification(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0266FC] focus:outline-none"
          >
            <option value="all">Any Verification</option>
            <option value="verified">Verified Only</option>
            <option value="unverified">Pending Verification</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>
          Showing{" "}
          <span className="font-mono font-semibold text-[#0266FC] tabular-nums">
            {candidates.length}
          </span>{" "}
          of{" "}
          <span className="font-mono font-semibold text-[#0266FC] tabular-nums">
            {total}
          </span>{" "}
          approved candidates
        </p>
      </div>

      {/* Grid / Loading / Empty */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : candidates.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {candidates.map((candidate) => (
            <CandidateCard key={candidate.id} candidate={candidate} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <h3 className="text-base font-semibold text-[#0266FC]">
            No matching candidates found
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Adjust your filters or clear search criteria to view all approved
            candidates.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50"
          >
            Previous
          </button>
          <span className="px-3 text-sm font-mono text-slate-600 tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
