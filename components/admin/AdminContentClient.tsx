"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ContentStatus, ContentType } from "@/types";

export interface AdminContentRow {
  id: string;
  title: string;
  caption: string;
  contentType: ContentType;
  mediaUrl?: string;
  status: ContentStatus;
  shareCount: number;
  candidateName: string;
  candidatePublishingSuspended: boolean;
  createdAt: string;
}

export function AdminContentClient({
  initialItems,
}: {
  initialItems: AdminContentRow[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<AdminContentRow[]>(initialItems);

  async function moderateItem(
    id: string,
    payload: {
      status?: ContentStatus;
      suspendCandidatePublishing?: boolean;
    }
  ) {
    try {
      const res = await fetch(`/api/admin/content/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Moderation update failed");
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...(payload.status ? { status: payload.status } : {}),
                ...(typeof payload.suspendCandidatePublishing === "boolean"
                  ? {
                      candidatePublishingSuspended:
                        payload.suspendCandidatePublishing,
                    }
                  : {}),
              }
            : item
        )
      );
      toast.success("Content moderation applied");
      router.refresh();
    } catch {
      toast.error("Network error moderating content");
    }
  }

  async function deleteItem(id: string) {
    try {
      const res = await fetch(`/api/admin/content/${id}`, { method: "DELETE" });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to remove content");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success("Content removed permanently");
      router.refresh();
    } catch {
      toast.error("Network error removing content");
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {items.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-600">
          No candidate campaign materials submitted yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Shares</th>
                <th className="px-4 py-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0266FC]">{item.title}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {item.contentType}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <p className="font-medium">{item.candidateName}</p>
                    {item.candidatePublishingSuspended && (
                      <p className="text-red-600 font-medium">
                        Publishing Suspended
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                        item.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                    {(item.shareCount ?? 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      {item.status !== "archived" ? (
                        <button
                          type="button"
                          onClick={() =>
                            moderateItem(item.id, { status: "archived" })
                          }
                          className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Archive
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            moderateItem(item.id, { status: "published" })
                          }
                          className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#0266FC] hover:bg-[#E3F2FD]"
                        >
                          Restore
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          moderateItem(item.id, {
                            suspendCandidatePublishing:
                              !item.candidatePublishingSuspended,
                          })
                        }
                        className="rounded border border-amber-200 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-50"
                      >
                        {item.candidatePublishingSuspended
                          ? "Allow Publishing"
                          : "Suspend Author"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(item.id)}
                        className="rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        Delete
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
  );
}
