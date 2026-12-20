"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { UserRole, UserStatus } from "@/types";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  restrictionReason: string;
  provider: string;
  referralCode: string;
  createdAt: string;
}

export function AdminUsersClient({
  initialUsers,
}: {
  initialUsers: AdminUserRow[];
}) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);

  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
  const [actionStatus, setActionStatus] = useState<UserStatus>("restricted");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (role !== "all") params.set("role", role);
      if (status !== "all") params.set("status", status);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const json = (await res.json()) as {
        success: boolean;
        data?: { users: AdminUserRow[] };
      };
      if (res.ok && json.success && json.data) {
        setUsers(json.data.users);
      }
    } catch {
      toast.error("Failed to filter users");
    } finally {
      setLoading(false);
    }
  }, [q, role, status]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchUsers();
    }, 250);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  async function applyStatusUpdate(
    userId: string,
    nextStatus: UserStatus,
    restrictionReason: string
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          restrictionReason,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: string;
      };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to update user status");
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, status: nextStatus, restrictionReason }
            : u
        )
      );
      toast.success(`User status updated to ${nextStatus}`);
      setSelectedUser(null);
      setReason("");
    } catch {
      toast.error("Network error updating user");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 rounded-xl border border-slate-200 bg-white p-4">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or email..."
          className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        >
          <option value="all">All Roles</option>
          <option value="citizen">Citizen</option>
          <option value="candidate">Candidate</option>
          <option value="admin">Admin</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="restricted">Restricted</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading && (
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500">
            Refreshing user directory...
          </div>
        )}
        {users.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No user accounts match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0266FC]">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700">
                      {u.role}
                    </td>
                    <td className="px-4 py-3 uppercase text-xs font-mono text-slate-500">
                      {u.provider}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          u.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : u.status === "restricted"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(u.createdAt).toLocaleDateString("en-NG")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {u.status !== "active" ? (
                          <button
                            type="button"
                            onClick={() => applyStatusUpdate(u.id, "active", "")}
                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#0266FC] hover:bg-[#E3F2FD]"
                          >
                            Reactivate
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUser(u);
                                setActionStatus("restricted");
                                setReason("");
                              }}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-50"
                            >
                              Restrict
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUser(u);
                                setActionStatus("suspended");
                                setReason("");
                              }}
                              className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                            >
                              Suspend
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0266FC] capitalize">
              {actionStatus} Account: {selectedUser.name}
            </h2>
            <p className="text-xs text-slate-600">
              {actionStatus === "restricted"
                ? "Restricted accounts cannot submit or alter public endorsements."
                : "Suspended accounts cannot access portals or endorse candidates."}
            </p>
            <div className="space-y-1.5">
              <label
                htmlFor="moderation-reason"
                className="block text-xs font-medium text-slate-700"
              >
                Governance Reason
              </label>
              <textarea
                id="moderation-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason recorded in the audit log and sent to the account holder..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  applyStatusUpdate(
                    selectedUser.id,
                    actionStatus,
                    reason.trim() || "Administrative moderation action"
                  )
                }
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {saving ? "Updating..." : `Confirm ${actionStatus}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
