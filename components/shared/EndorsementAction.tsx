"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Share2, ThumbsUp, UserPlus, X } from "lucide-react";
import { EndorsementCelebration } from "./EndorsementCelebration";
import { ShareRecommendDialog, type ShareDialogMode } from "./ShareRecommendDialog";
import type { PublicCandidateDTO } from "@/types";

interface EndorsementActionProps {
  candidate: PublicCandidateDTO;
  initialEndorsementStatus: "active" | "withdrawn" | null;
  isAuthenticated: boolean;
  referralCode?: string | null;
  sharerName?: string | null;
}

export function EndorsementAction({
  candidate,
  initialEndorsementStatus,
  isAuthenticated,
  referralCode,
  sharerName,
}: EndorsementActionProps) {
  const router = useRouter();
  const [endorsementStatus, setEndorsementStatus] = useState(
    initialEndorsementStatus
  );
  const [count, setCount] = useState(candidate.endorsementCount);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [shareDialogMode, setShareDialogMode] =
    useState<ShareDialogMode | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const isActive = endorsementStatus === "active";

  async function handleConfirmEndorseOrWithdraw() {
    setSubmitting(true);
    try {
      const endpoint = isActive
        ? `/api/candidates/${candidate.id}/withdraw`
        : `/api/candidates/${candidate.id}/endorse`;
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

      setEndorsementStatus(json.data.status);
      setCount(json.data.endorsementCount);
      setConfirmOpen(false);

      if (json.data.status === "active") {
        setCelebrationKey((k) => k + 1);
        toast.success(`Public endorsement recorded for ${candidate.fullName}`, {
          action: {
            label: "Share Update",
            onClick: () => setShareDialogMode("endorsement"),
          },
        });
        window.setTimeout(() => {
          setShareDialogMode("endorsement");
        }, 700);
      } else {
        toast.success(`Endorsement withdrawn for ${candidate.fullName}`);
      }
      router.refresh();
    } catch {
      toast.error("Network error while updating endorsement");
    } finally {
      setSubmitting(false);
    }
  }

  function onEndorseClick() {
    if (!isAuthenticated) {
      router.push(
        `/sign-in?redirect_url=${encodeURIComponent(`/candidates/${candidate.slug}`)}`
      );
      return;
    }
    setConfirmOpen(true);
  }

  return (
    <div className="space-y-4">
      {/* Primary Endorsement Card */}
      <div className="rounded-2xl border border-[#0266FC]/20 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            {isActive ? (
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-[#0266FC]"
                aria-hidden="true"
              />
            ) : (
              <ThumbsUp
                className="h-4 w-4 shrink-0 text-[#0266FC]"
                aria-hidden="true"
              />
            )}
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0266FC]">
              {isActive ? "Endorsement Recorded" : "Public Endorsement"}
            </h2>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
            {isActive ? (
              <>
                Your voluntary public support for{" "}
                <strong className="font-semibold text-slate-900">
                  {candidate.fullName}
                </strong>{" "}
                is now active. This is not an official election vote, and you
                can withdraw at any time.
              </>
            ) : (
              <>
                Declare voluntary public support for{" "}
                <strong className="font-semibold text-slate-900">
                  {candidate.fullName}
                </strong>{" "}
                on Campaignner. This is not an official election vote, and you
                can withdraw at any time.
              </>
            )}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="min-w-0">
            <p className="font-mono text-xl sm:text-2xl font-extrabold text-[#0266FC] tabular-nums leading-none">
              {count.toLocaleString()}
            </p>
            <p className="mt-1 truncate text-xs text-slate-600">
              public {count === 1 ? "endorsement" : "endorsements"}
            </p>
          </div>

          <div className="relative inline-flex shrink-0">
            <EndorsementCelebration
              activeKey={celebrationKey}
              variant="onLight"
              onComplete={() => setCelebrationKey(0)}
            />
            <button
              type="button"
              onClick={onEndorseClick}
              className="relative inline-flex items-center justify-center gap-2 rounded-full bg-[#0266FC] px-5 py-2.5 sm:px-6 sm:py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0152CC] active:scale-95 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266FC]"
            >
              <ThumbsUp className="h-4 w-4 text-white" aria-hidden="true" />
              <span>
                {isActive
                  ? "Endorsed"
                  : endorsementStatus === "withdrawn"
                  ? "Re-endorse"
                  : "Endorse"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Share & Recommend Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-3.5">
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            Ready to tell your circle?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
            {isActive
              ? `“I just endorsed ${candidate.fullName} on Campaignner. View their profile and decide for yourself.”`
              : `“Check out ${candidate.fullName} on Campaignner. View their profile and decide for yourself.”`}
          </p>
        </div>

        <div className="flex flex-row items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setShareDialogMode("share")}
            className="inline-flex flex-1 min-w-0 items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-[#0266FC]/35 bg-white px-3 py-2.5 sm:px-5 text-xs sm:text-sm font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266FC]"
          >
            <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#0266FC]" aria-hidden="true" />
            <span className="truncate">Share Profile</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isAuthenticated) {
                router.push(
                  `/sign-in?redirect_url=${encodeURIComponent(`/candidates/${candidate.slug}`)}`
                );
                return;
              }
              setShareDialogMode("recommend");
            }}
            className="inline-flex flex-1 min-w-0 items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-[#0266FC]/35 bg-white px-3 py-2.5 sm:px-5 text-xs sm:text-sm font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266FC]"
          >
            <UserPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#0266FC]" aria-hidden="true" />
            <span className="truncate">Recommend</span>
          </button>
        </div>
      </div>

      {/* Confirmation dialog */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="endorse-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3
                id="endorse-confirm-title"
                className="text-lg font-semibold text-[#0266FC]"
              >
                {isActive
                  ? `Withdraw endorsement for ${candidate.fullName}?`
                  : `Confirm public endorsement for ${candidate.fullName}`}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                aria-label="Close"
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {isActive
                ? "Withdrawing removes your active endorsement from this candidate's public count. You can re-endorse later if you choose."
                : "Your endorsement is a voluntary public expression of support for this candidate on Campaignner. It does not constitute an official vote or ballot commitment, and you may withdraw it at any time."}
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
                className="rounded-3xl border border-[#0266FC]/35 bg-white px-6 py-3 text-sm font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmEndorseOrWithdraw}
                disabled={submitting}
                className={`rounded-3xl px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer ${
                  isActive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-[#0266FC] hover:bg-[#0152CC]"
                }`}
              >
                {submitting
                  ? "Processing..."
                  : isActive
                  ? "Confirm Withdrawal"
                  : "Confirm Endorsement"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ShareRecommendDialog
        open={shareDialogMode !== null}
        onClose={() => setShareDialogMode(null)}
        mode={shareDialogMode || "share"}
        candidate={{ ...candidate, endorsementCount: count }}
        referralCode={referralCode}
        sharerName={sharerName}
        hasActiveEndorsement={isActive}
      />
    </div>
  );
}
