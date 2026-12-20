"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ExternalLink, Share2 } from "lucide-react";

export interface CitizenEndorsementRow {
  id: string;
  status: "active" | "withdrawn";
  endorsedAt: string;
  withdrawnAt: string | null;
  candidate: {
    id: string;
    fullName: string;
    slug: string;
    image?: string;
    position: string;
    state: string;
    constituency: string;
    partyAbbreviation: string;
  } | null;
}

export function CitizenEndorsementsClient({
  initialRows,
}: {
  initialRows: CitizenEndorsementRow[];
}) {
  const [rows, setRows] = useState(initialRows);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleWithdraw(candidateId: string, candidateName: string) {
    setBusyId(candidateId);
    try {
      const res = await fetch(`/api/candidates/${candidateId}/withdraw`, {
        method: "POST",
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to withdraw endorsement");
        return;
      }

      setRows((prev) =>
        prev.map((row) =>
          row.candidate?.id === candidateId
            ? {
                ...row,
                status: "withdrawn",
                withdrawnAt: new Date().toISOString(),
              }
            : row
        )
      );
      toast.success(`Endorsement withdrawn for ${candidateName}`);
    } catch {
      toast.error("Network error updating endorsement");
    } finally {
      setBusyId(null);
    }
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
        <p className="text-base font-semibold text-[#0266FC]">
          No endorsements recorded yet
        </p>
        <p className="text-sm text-slate-600">
          Browse verified candidates to declare voluntary public support.
        </p>
        <Link
          href="/candidates"
          className="inline-block rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-medium text-white hover:bg-[#0152CC]"
        >
          Explore Candidates
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="divide-y divide-slate-200">
        {rows.map((row) => {
          const c = row.candidate;
          if (!c) return null;
          return (
            <div
              key={row.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4 min-w-0">
                {c.image ? (
                  <img
                    src={c.image}
                    alt={c.fullName}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#E3F2FD] text-sm font-bold text-[#0266FC]">
                    {c.fullName.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="font-semibold text-[#0266FC] truncate">
                    {c.fullName}
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {c.partyAbbreviation} · {c.position} · {c.state}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Status:{" "}
                    <span
                      className={
                        row.status === "active"
                          ? "font-semibold text-emerald-700"
                          : "font-medium text-slate-600"
                      }
                    >
                      {row.status === "active" ? "Active" : "Withdrawn"}
                    </span>{" "}
                    · Endorsed{" "}
                    {new Date(row.endorsedAt).toLocaleDateString("en-NG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href={`/candidates/${c.slug}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  View Profile
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/candidates/${c.slug}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#0266FC] hover:bg-slate-50"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </Link>
                {row.status === "active" && (
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => handleWithdraw(c.id, c.fullName)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {busyId === c.id ? "Withdrawing..." : "Withdraw"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
