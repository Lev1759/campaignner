"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { CandidateCard } from "@/components/shared/CandidateCard";
import type { PublicCandidateDTO, PublicPartyDTO } from "@/types";

const FEATURED_LIMIT = 8;

function shuffleCandidates(list: PublicCandidateDTO[]): PublicCandidateDTO[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface CandidateDiscoverySectionProps {
  initialCandidates: PublicCandidateDTO[];
  initialTotal: number;
  parties: PublicPartyDTO[];
  isAuthenticated: boolean;
  referralCode?: string | null;
  initialEndorsementMap: Record<string, "active" | "withdrawn">;
}

export function CandidateDiscoverySection({
  initialCandidates,
}: CandidateDiscoverySectionProps) {
  const hasInteracted = useRef(false);

  const [q, setQ] = useState("");
  const queryRef = useRef("");
  const initialSlice = initialCandidates.slice(0, FEATURED_LIMIT);
  const visibleIdsRef = useRef<string[]>(initialSlice.map((c) => c.id));
  const [candidates, setCandidates] =
    useState<PublicCandidateDTO[]>(initialSlice);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const hasSearch = q.trim().length > 0;

  useEffect(() => {
    queryRef.current = q.trim();
  }, [q]);

  // Real-time SSE updates for featured candidates (admin toggles, edits, deletes, endorsements)
  useEffect(() => {
    let active = true;
    const eventSource = new EventSource(
      "/api/candidates/featured/stream?limit=50"
    );

    const reconcileVisibleSlice = (pool: PublicCandidateDTO[]) => {
      const byId = new Map(pool.map((c) => [c.id, c]));
      const kept: PublicCandidateDTO[] = [];
      for (const id of visibleIdsRef.current) {
        const match = byId.get(id);
        if (match) kept.push(match);
      }

      if (kept.length < FEATURED_LIMIT) {
        const keptIds = new Set(kept.map((c) => c.id));
        const remaining = shuffleCandidates(
          pool.filter((c) => !keptIds.has(c.id))
        );
        for (const candidate of remaining) {
          if (kept.length >= FEATURED_LIMIT) break;
          kept.push(candidate);
        }
      }

      const next = kept.slice(0, FEATURED_LIMIT);
      visibleIdsRef.current = next.map((c) => c.id);
      return next;
    };

    const refreshFiltered = async (searchQuery: string, rotate = false) => {
      try {
        const params = new URLSearchParams({ limit: String(FEATURED_LIMIT) });
        if (searchQuery) {
          params.set("q", searchQuery);
        } else if (rotate) {
          params.set("random", "1");
        }
        const res = await fetch(
          `/api/candidates/featured?${params.toString()}`,
          {
            cache: "no-store",
          }
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          success: boolean;
          data?: { candidates: PublicCandidateDTO[]; total: number };
        };
        if (
          active &&
          json.success &&
          json.data &&
          queryRef.current === searchQuery
        ) {
          const next = json.data.candidates.slice(0, FEATURED_LIMIT);
          if (!searchQuery) {
            visibleIdsRef.current = next.map((c) => c.id);
          }
          setCandidates(next);
          setFetchError(null);
        }
      } catch {
        // Keep current visible list on transient refresh error
      }
    };

    const handleFeaturedEvent = (event: MessageEvent<string>) => {
      if (!active) return;
      const currentQuery = queryRef.current;
      if (currentQuery) {
        void refreshFiltered(currentQuery);
        return;
      }
      try {
        const payload = JSON.parse(event.data) as {
          candidates?: PublicCandidateDTO[];
        };
        if (Array.isArray(payload.candidates)) {
          setCandidates(reconcileVisibleSlice(payload.candidates));
          setFetchError(null);
        }
      } catch {
        void refreshFiltered("");
      }
    };

    const handleManualRefresh = () => {
      void refreshFiltered(queryRef.current, !queryRef.current);
    };

    eventSource.addEventListener(
      "featured",
      handleFeaturedEvent as EventListener
    );
    window.addEventListener("campaignner:refresh", handleManualRefresh);

    return () => {
      active = false;
      eventSource.removeEventListener(
        "featured",
        handleFeaturedEvent as EventListener
      );
      eventSource.close();
      window.removeEventListener("campaignner:refresh", handleManualRefresh);
    };
  }, []);

  useEffect(() => {
    if (!hasInteracted.current) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const trimmed = q.trim();
        const params = new URLSearchParams({ limit: String(FEATURED_LIMIT) });
        if (trimmed) {
          params.set("q", trimmed);
        } else {
          params.set("random", "1");
        }

        const res = await fetch(
          `/api/candidates/featured?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );
        const json = (await res.json()) as {
          success: boolean;
          data?: { candidates: PublicCandidateDTO[]; total: number };
          error?: string;
        };

        if (!res.ok || !json.success || !json.data) {
          setFetchError(
            json.error || "Unable to load featured candidates right now."
          );
          return;
        }

        const next = json.data.candidates.slice(0, FEATURED_LIMIT);
        if (!trimmed) {
          visibleIdsRef.current = next.map((c) => c.id);
        }
        setCandidates(next);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setFetchError("Unable to reach featured candidates list.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  function handleSearchChange(value: string) {
    hasInteracted.current = true;
    setQ(value);
  }

  function clearSearch() {
    hasInteracted.current = true;
    setQ("");
  }

  return (
    <section
      id="discover"
      aria-labelledby="discover-heading"
      className="bg-[#0266FC] scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        {/* Heading + View Full Directory link */}
        <div className="flex flex-col items-center justify-center gap-3 text-center">
          <h2
            id="discover-heading"
            className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance"
          >
            Featured Candidates
          </h2>

          <Link
            href="/candidates"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-opacity hover:opacity-85 whitespace-nowrap"
          >
            <span>View Full Directory</span>
            <ArrowRight className="h-4 w-4 text-white" aria-hidden="true" />
          </Link>
        </div>

        {/* Centered Search Input */}
        <div className="mx-auto mt-8 max-w-xl">
          <div className="relative">
            <label htmlFor="home-candidate-search" className="sr-only">
              Search candidates
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80"
              aria-hidden="true"
            />
            <input
              id="home-candidate-search"
              type="search"
              value={q}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search candidates..."
              className="w-full rounded-3xl border border-white/40 bg-[#0266FC] py-3.5 pl-11 pr-11 text-sm text-white placeholder:text-white/75 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/40"
            />
            {loading ? (
              <Loader2
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-white"
                aria-hidden="true"
              />
            ) : hasSearch ? (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0266FC] hover:bg-white/90 cursor-pointer"
              >
                <X className="h-3.5 w-3.5 text-[#0266FC]" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Error state */}
        {fetchError && (
          <div className="mt-6 rounded-xl border border-white/40 bg-[#0266FC] px-4 py-3 text-sm text-white text-center">
            {fetchError}
          </div>
        )}

        {/* Candidate grid or empty state */}
        {candidates.length > 0 ? (
          <div
            className={`mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 transition-opacity ${
              loading ? "opacity-60" : "opacity-100"
            }`}
          >
            {candidates.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-white/25 bg-[#0266FC] p-10 text-center">
            <p className="text-base font-semibold text-white">
              {hasSearch
                ? "No featured candidates match your search."
                : "No featured candidates available."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {hasSearch && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="rounded-3xl bg-white px-7 py-3.5 text-sm font-bold text-[#0266FC] hover:bg-white/90 cursor-pointer"
                >
                  Clear Search
                </button>
              )}
              <Link
                href="/candidates"
                className="rounded-3xl border border-white/50 bg-[#0266FC] px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10"
              >
                View Full Directory
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
