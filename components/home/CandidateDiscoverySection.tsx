"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Search,
  ThumbsUp,
  X,
} from "lucide-react";
import { CandidateEditMenu } from "@/components/shared/CandidateEditMenu";
import { EndorsementCelebration } from "@/components/shared/EndorsementCelebration";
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

function CandidatePortrait({ candidate }: { candidate: PublicCandidateDTO }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = candidate.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  if (candidate.image && !imgFailed) {
    return (
      <img
        src={candidate.image}
        alt={`${candidate.fullName} official portrait`}
        loading="eager"
        decoding="sync"
        onError={() => setImgFailed(true)}
        className="h-72 w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-72 w-full items-center justify-center bg-white text-3xl font-extrabold text-[#0266FC]"
    >
      {initials || "CN"}
    </div>
  );
}

export function CandidateDiscoverySection({
  initialCandidates,
  isAuthenticated,
  initialEndorsementMap,
}: CandidateDiscoverySectionProps) {
  const router = useRouter();
  const hasInteracted = useRef(false);

  const [q, setQ] = useState("");
  const queryRef = useRef("");
  const initialSlice = initialCandidates.slice(0, FEATURED_LIMIT);
  const visibleIdsRef = useRef<string[]>(initialSlice.map((c) => c.id));
  const [candidates, setCandidates] =
    useState<PublicCandidateDTO[]>(initialSlice);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [endorsementMap, setEndorsementMap] = useState<
    Record<string, "active" | "withdrawn">
  >(initialEndorsementMap);
  const [confirmCandidate, setConfirmCandidate] =
    useState<PublicCandidateDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [celebrating, setCelebrating] = useState<{
    id: string;
    key: number;
  } | null>(null);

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
        const res = await fetch(`/api/candidates/featured?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          success: boolean;
          data?: { candidates: PublicCandidateDTO[]; total: number };
        };
        if (active && json.success && json.data && queryRef.current === searchQuery) {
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

    eventSource.addEventListener("featured", handleFeaturedEvent as EventListener);
    window.addEventListener("campaignner:refresh", handleManualRefresh);

    return () => {
      active = false;
      eventSource.removeEventListener("featured", handleFeaturedEvent as EventListener);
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

        const res = await fetch(`/api/candidates/featured?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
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

  useEffect(() => {
    if (!confirmCandidate) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        setConfirmCandidate(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmCandidate, submitting]);

  function handleSearchChange(value: string) {
    hasInteracted.current = true;
    setQ(value);
  }

  function clearSearch() {
    hasInteracted.current = true;
    setQ("");
  }

  function handleEndorseClick(candidate: PublicCandidateDTO) {
    if (!isAuthenticated) {
      router.push(
        `/sign-in?redirect_url=${encodeURIComponent(`/candidates/${candidate.slug}`)}`
      );
      return;
    }
    setConfirmCandidate(candidate);
  }

  async function handleConfirmEndorseOrWithdraw() {
    if (!confirmCandidate) return;
    const isActive = endorsementMap[confirmCandidate.id] === "active";
    setSubmitting(true);

    try {
      const endpoint = isActive
        ? `/api/candidates/${confirmCandidate.id}/withdraw`
        : `/api/candidates/${confirmCandidate.id}/endorse`;

      const res = await fetch(endpoint, { method: "POST" });
      const json = (await res.json()) as {
        success: boolean;
        data?: { status: "active" | "withdrawn"; endorsementCount: number };
        error?: string;
      };

      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Unable to update endorsement");
        return;
      }

      const nextStatus = json.data.status;
      const nextCount = json.data.endorsementCount;
      const targetCandidate = confirmCandidate;

      setEndorsementMap((prev) => ({
        ...prev,
        [targetCandidate.id]: nextStatus,
      }));
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === targetCandidate.id
            ? { ...c, endorsementCount: nextCount }
            : c
        )
      );
      setConfirmCandidate(null);

      if (nextStatus === "active") {
        setCelebrating({ id: targetCandidate.id, key: Date.now() });
        toast.success(`Endorsement recorded for ${targetCandidate.fullName}`);
      } else {
        toast.success(`Endorsement withdrawn for ${targetCandidate.fullName}`);
      }
      router.refresh();
    } catch {
      toast.error("Network error while updating endorsement");
    } finally {
      setSubmitting(false);
    }
  }

  const confirmIsActive = confirmCandidate
    ? endorsementMap[confirmCandidate.id] === "active"
    : false;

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
            className={`mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 transition-opacity ${
              loading ? "opacity-60" : "opacity-100"
            }`}
          >
            {candidates.map((candidate) => {
              const isEndorsed = endorsementMap[candidate.id] === "active";
              const isUnverified = candidate.verification !== "verified";
              const requestEditHref = `/contact?subject=${encodeURIComponent(
                `Edit Request: ${candidate.fullName} (${candidate.party?.abbreviation || "Independent"})`
              )}&candidate=${encodeURIComponent(candidate.fullName)}`;

              const partyLabel = candidate.party
                ? candidate.party.abbreviation
                  ? `${candidate.party.name} (${candidate.party.abbreviation})`
                  : candidate.party.name
                : "Independent";

              return (
                <article
                  key={candidate.id}
                  className="candidate-card-scale group relative flex flex-col justify-between rounded-2xl border border-white/30 bg-[#0266FC] text-white transition-colors hover:border-white/70"
                >
                  <div>
                    {isUnverified && (
                      <CandidateEditMenu
                        candidateName={candidate.fullName}
                        requestEditHref={requestEditHref}
                      />
                    )}

                    <Link
                      href={`/candidates/${candidate.slug}`}
                      className="relative z-0 block w-full overflow-hidden rounded-t-2xl bg-white/10"
                    >
                      <CandidatePortrait candidate={candidate} />
                    </Link>

                    <div className="flex flex-col gap-1.5 p-5 pb-0">
                      <Link
                        href={`/candidates/${candidate.slug}`}
                        className="text-lg font-extrabold leading-snug text-white transition-opacity hover:opacity-85"
                      >
                        {candidate.fullName}
                      </Link>

                      <p className="text-xs font-semibold text-white/90">
                        {partyLabel}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-white/90">
                        {candidate.age ? (
                          <>
                            <span className="font-mono tabular-nums">
                              Age {candidate.age}
                            </span>
                            <span aria-hidden="true" className="text-white/60">
                              ·
                            </span>
                          </>
                        ) : null}
                        <span className="font-medium text-white">
                          {candidate.position}
                        </span>
                      </div>

                      <p className="pt-1 text-xs text-white/90">
                        <strong className="font-mono text-sm font-bold text-white tabular-nums">
                          {candidate.endorsementCount.toLocaleString()}
                        </strong>{" "}
                        {candidate.endorsementCount === 1
                          ? "endorsement"
                          : "endorsements"}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-4">
                    <div className="relative">
                      {celebrating?.id === candidate.id && (
                        <EndorsementCelebration
                          activeKey={celebrating.key}
                          variant="onDark"
                          onComplete={() => setCelebrating(null)}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleEndorseClick(candidate)}
                        className="relative flex w-full items-center justify-center gap-2.5 rounded-3xl bg-white px-7 py-4 text-base font-bold text-[#0266FC] shadow-sm transition-transform hover:bg-white/90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
                      >
                        {isEndorsed ? (
                          <>
                            <CheckCircle2
                              className="h-5 w-5 text-[#0266FC]"
                              aria-hidden="true"
                            />
                            Endorsed
                          </>
                        ) : (
                          <>
                            <ThumbsUp
                              className="h-5 w-5 text-[#0266FC]"
                              aria-hidden="true"
                            />
                            Endorse
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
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

      {/* Explicit Endorsement Confirmation Dialog */}
      {confirmCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-endorse-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/30 bg-[#0266FC] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h3
                id="home-endorse-confirm-title"
                className="text-lg font-bold text-white"
              >
                {confirmIsActive
                  ? `Withdraw endorsement for ${confirmCandidate.fullName}?`
                  : `Confirm endorsement for ${confirmCandidate.fullName}`}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmCandidate(null)}
                disabled={submitting}
                aria-label="Close confirmation dialog"
                className="rounded-3xl bg-white p-2 text-[#0266FC] hover:bg-white/90 cursor-pointer"
              >
                <X className="h-4 w-4 text-[#0266FC]" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-white/95">
              {confirmIsActive
                ? "Withdrawing removes your active endorsement from this candidate's public count. You may re-endorse at any time."
                : "Your endorsement is a voluntary public expression of support on Campaignner. It does not constitute an official vote or ballot commitment, and you may withdraw it at any time."}
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmCandidate(null)}
                disabled={submitting}
                className="rounded-3xl bg-white px-6 py-3 text-sm font-bold text-[#0266FC] hover:bg-white/90 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmEndorseOrWithdraw}
                disabled={submitting}
                className="rounded-3xl bg-white px-6 py-3 text-sm font-bold text-[#0266FC] hover:bg-white/90 cursor-pointer"
              >
                {submitting
                  ? "Processing..."
                  : confirmIsActive
                  ? "Confirm Withdrawal"
                  : "Confirm Endorsement"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
