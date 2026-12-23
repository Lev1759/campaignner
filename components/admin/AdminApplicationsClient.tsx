"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import type { ApplicationStatus, SupportingDocument } from "@/types";

export interface AdminApplicationRow {
  id: string;
  reference: string;
  applicantName: string;
  email: string;
  phone: string;
  partyName: string;
  position: string;
  state: string;
  constituency: string;
  electionCycle: string;
  website?: string;
  introduction: string;
  additionalInformation?: string;
  supportingDocuments: SupportingDocument[];
  status: ApplicationStatus;
  adminNotes: string;
  createdAt: string;
}

export function AdminApplicationsClient({
  initialApplications,
}: {
  initialApplications: AdminApplicationRow[];
}) {
  const router = useRouter();
  const [applications, setApplications] =
    useState<AdminApplicationRow[]>(initialApplications);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<AdminApplicationRow | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastInviteUrl, setLastInviteUrl] = useState<{
    applicantName: string;
    url: string;
  } | null>(null);

  const filtered = applications.filter((a) => {
    const matchesQ =
      !q.trim() ||
      a.applicantName.toLowerCase().includes(q.toLowerCase()) ||
      a.email.toLowerCase().includes(q.toLowerCase()) ||
      a.reference.toLowerCase().includes(q.toLowerCase());
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  async function handleReviewAction(
    id: string,
    action:
      | "under_review"
      | "additional_information_required"
      | "approve"
      | "reject"
      | "archive"
  ) {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/candidate-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, adminNotes }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { status: ApplicationStatus; onboardingUrl?: string };
        error?: string;
      };
      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Failed to review application");
        return;
      }

      const nextStatus = json.data.status;
      setApplications((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status: nextStatus, adminNotes } : a
        )
      );
      if (action === "approve" && json.data.onboardingUrl) {
        setLastInviteUrl({
          applicantName: selected?.applicantName || "Candidate",
          url: json.data.onboardingUrl,
        });
      }
      setSelected(null);
      toast.success(
        action === "approve"
          ? "Application approved & onboarding link generated"
          : `Application marked as ${nextStatus.replaceAll("_", " ")}`
      );
      router.refresh();
    } catch {
      toast.error("Network error reviewing application");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {lastInviteUrl && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold text-emerald-900">
              Onboarding link ready for {lastInviteUrl.applicantName}
            </p>
            <p className="truncate font-mono text-xs text-emerald-800">
              {lastInviteUrl.url}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(lastInviteUrl.url);
                  toast.success("Onboarding link copied");
                } catch {
                  toast.error("Could not copy link automatically");
                }
              }}
              className="rounded-lg bg-[#0266FC] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0152CC] cursor-pointer"
            >
              Copy Link
            </button>
            <button
              type="button"
              onClick={() => setLastInviteUrl(null)}
              className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-emerald-900 hover:bg-emerald-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl border border-slate-200 bg-white p-4">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search applicant, email, or reference..."
          className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="additional_information_required">
            Additional Info Required
          </option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No candidate enrolment applications match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Reference &amp; Applicant</th>
                  <th className="px-4 py-3">Party &amp; Office</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-[#0266FC]">
                        {app.reference}
                      </p>
                      <p className="font-medium text-[#0266FC]">
                        {app.applicantName}
                      </p>
                      <p className="text-xs text-slate-500">{app.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">
                        {app.partyName} · {app.position}
                      </p>
                      <p>
                        {app.state} · {app.constituency}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          app.status === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : app.status === "rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {app.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(app.createdAt).toLocaleDateString("en-NG")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(app);
                          setAdminNotes(app.adminNotes || "");
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#0266FC] hover:bg-[#E3F2FD]"
                      >
                        Inspect &amp; Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-[#0266FC]">
                  {selected.reference}
                </p>
                <h2 className="text-lg font-bold text-[#0266FC]">
                  {selected.applicantName}
                </h2>
                <p className="text-xs text-slate-600">
                  {selected.email} · {selected.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-slate-500">Party</p>
                <p className="font-semibold text-[#0266FC]">
                  {selected.partyName}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Position</p>
                <p className="font-semibold text-[#0266FC]">
                  {selected.position}
                </p>
              </div>
              <div>
                <p className="text-slate-500">State &amp; Constituency</p>
                <p className="font-semibold text-[#0266FC]">
                  {selected.state} · {selected.constituency}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Election Cycle</p>
                <p className="font-semibold text-[#0266FC]">
                  {selected.electionCycle}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-xs font-semibold text-slate-700">
                Candidate Introduction
              </p>
              <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                {selected.introduction}
              </p>
            </div>

            {selected.supportingDocuments.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Supporting Verification Documents
                </p>
                <ul className="space-y-1.5">
                  {selected.supportingDocuments.map((doc, idx) => (
                    <li key={`${doc.url}-${idx}`}>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0266FC] hover:underline"
                      >
                        {doc.name}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-notes"
                className="block text-xs font-medium text-slate-700"
              >
                Review Notes / Applicant Feedback
              </label>
              <textarea
                id="admin-notes"
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Required if requesting additional info or rejecting..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleReviewAction(selected.id, "approve")}
                className="rounded-lg bg-[#0266FC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60 cursor-pointer"
              >
                {selected.status === "approved"
                  ? "Regenerate & Resend Invite"
                  : "Approve & Send Onboarding Invite"}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleReviewAction(
                    selected.id,
                    "additional_information_required"
                  )
                }
                className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
              >
                Request More Info
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleReviewAction(selected.id, "under_review")}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Mark Under Review
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleReviewAction(selected.id, "reject")}
                className="rounded-lg border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                Reject
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleReviewAction(selected.id, "archive")}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-60"
              >
                Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
