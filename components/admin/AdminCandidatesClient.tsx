"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import {
  DEFAULT_ELECTION_CYCLES,
  NIGERIAN_STATE_NAMES,
  POLITICAL_POSITIONS,
} from "@/constants/nigeria";
import type { CandidateStatus, VerificationStatus } from "@/types";

interface AdminCandidateRow {
  id: string;
  fullName: string;
  slug: string;
  partyName: string;
  partyAbbreviation: string;
  position: string;
  state: string;
  constituency: string;
  electionCycle: string;
  status: CandidateStatus;
  verification: VerificationStatus;
  featured: boolean;
  endorsementCount: number;
}

interface PartyOption {
  id: string;
  name: string;
  abbreviation: string;
}

export function AdminCandidatesClient({
  initialCandidates,
  parties,
}: {
  initialCandidates: AdminCandidateRow[];
  parties: PartyOption[];
}) {
  const router = useRouter();
  const [candidates, setCandidates] =
    useState<AdminCandidateRow[]>(initialCandidates);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [fullName, setFullName] = useState("");
  const [partyId, setPartyId] = useState(parties[0]?.id || "");
  const [position, setPosition] = useState<string>(POLITICAL_POSITIONS[0]);
  const [state, setState] = useState<string>(NIGERIAN_STATE_NAMES[0] || "Lagos");
  const [constituency, setConstituency] = useState("");
  const [electionCycle, setElectionCycle] = useState<string>(
    DEFAULT_ELECTION_CYCLES[0].name
  );
  const [campaignStatement, setCampaignStatement] = useState("");
  const [bio, setBio] = useState("");

  const filtered = candidates.filter((c) => {
    const matchesQ =
      !q.trim() ||
      c.fullName.toLowerCase().includes(q.toLowerCase()) ||
      c.constituency.toLowerCase().includes(q.toLowerCase()) ||
      c.state.toLowerCase().includes(q.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || c.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  async function patchCandidate(
    id: string,
    payload: Partial<{
      status: CandidateStatus;
      verification: VerificationStatus;
      featured: boolean;
    }>
  ) {
    try {
      const res = await fetch(`/api/admin/candidates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Update failed");
        return;
      }
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...payload } : c))
      );
      toast.success("Candidate record updated");
      router.refresh();
    } catch {
      toast.error("Network error updating candidate");
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!partyId) {
      toast.error("Create a political party in Political Parties first");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          partyId,
          position,
          state,
          constituency,
          electionCycle,
          campaignStatement,
          bio,
          status: "approved",
          verification: "verified",
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { id: string; slug: string };
        error?: string;
      };
      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Failed to create candidate");
        return;
      }

      const selectedParty = parties.find((p) => p.id === partyId);
      setCandidates((prev) => [
        {
          id: json.data!.id,
          fullName,
          slug: json.data!.slug,
          partyName: selectedParty?.name || "Independent",
          partyAbbreviation: selectedParty?.abbreviation || "IND",
          position,
          state,
          constituency,
          electionCycle,
          status: "approved",
          verification: "verified",
          featured: false,
          endorsementCount: 0,
        },
        ...prev,
      ]);
      setCreateOpen(false);
      setFullName("");
      setConstituency("");
      setCampaignStatement("");
      setBio("");
      toast.success("Verified candidate created");
      router.refresh();
    } catch {
      toast.error("Network error creating candidate");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search candidate, state, or constituency..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
          >
            <option value="all">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0152CC] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Candidate
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No candidates found matching your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Office &amp; Location</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Endorsements</th>
                  <th className="px-4 py-3 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/candidates/${c.id}`}
                        className="font-semibold text-[#0266FC] hover:underline"
                      >
                        {c.fullName}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {c.partyAbbreviation} · {c.electionCycle}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{c.position}</p>
                      <p>
                        {c.state} · {c.constituency}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          c.status === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : c.status === "suspended"
                            ? "bg-red-50 text-red-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          c.verification === "verified"
                            ? "bg-[#E3F2FD] text-[#0266FC]"
                            : c.verification === "revoked"
                            ? "bg-red-50 text-red-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {c.verification}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                      {(c.endorsementCount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <Link
                          href={`/admin/candidates/${c.id}`}
                          className="rounded-3xl bg-[#0266FC] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0152CC]"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            patchCandidate(c.id, {
                              verification:
                                c.verification === "verified"
                                  ? "revoked"
                                  : "verified",
                            })
                          }
                          className="rounded border border-slate-200 px-2 py-1 text-xs font-medium text-[#0266FC] hover:bg-[#E3F2FD]"
                        >
                          {c.verification === "verified"
                            ? "Revoke Badge"
                            : "Verify"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchCandidate(c.id, { featured: !c.featured })
                          }
                          className="rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {c.featured ? "Unfeature" : "Feature"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchCandidate(c.id, {
                              status:
                                c.status === "approved"
                                  ? "suspended"
                                  : "approved",
                            })
                          }
                          className="rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {c.status === "approved" ? "Suspend" : "Approve"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-lg font-bold text-[#0266FC]">
              Create Verified Candidate
            </h2>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Political Party
                </label>
                <select
                  value={partyId}
                  onChange={(e) => setPartyId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  {parties.length === 0 ? (
                    <option value="">No parties available</option>
                  ) : (
                    parties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.abbreviation} — {p.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Position
                </label>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  {POLITICAL_POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  State
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  {NIGERIAN_STATE_NAMES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Election Cycle
                </label>
                <select
                  value={electionCycle}
                  onChange={(e) => setElectionCycle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  {DEFAULT_ELECTION_CYCLES.map((ec) => (
                    <option key={ec.name} value={ec.name}>
                      {ec.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Constituency
              </label>
              <input
                type="text"
                required
                value={constituency}
                onChange={(e) => setConstituency(e.target.value)}
                placeholder="e.g. Lagos Central Senatorial District"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Campaign Statement
              </label>
              <textarea
                rows={2}
                value={campaignStatement}
                onChange={(e) => setCampaignStatement(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Biography
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-[#0266FC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60"
              >
                {creating ? "Creating..." : "Create Candidate"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
