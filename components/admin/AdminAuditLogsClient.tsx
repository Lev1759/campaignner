"use client";

import { useState } from "react";

export interface AuditLogRow {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  timestamp: string;
}

export function AdminAuditLogsClient({
  initialLogs,
}: {
  initialLogs: AuditLogRow[];
}) {
  const [actionFilter, setActionFilter] = useState("");

  const filtered = initialLogs.filter((l) =>
    !actionFilter.trim()
      ? true
      : l.action.toLowerCase().includes(actionFilter.toLowerCase()) ||
        l.actorEmail.toLowerCase().includes(actionFilter.toLowerCase()) ||
        l.targetType.toLowerCase().includes(actionFilter.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <input
          type="search"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          placeholder="Filter by action code, actor email, or target type..."
          className="w-full max-w-md rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No audit log entries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0266FC]">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {log.actorEmail} ({log.actorRole})
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {log.targetType} ·{" "}
                      <span className="font-mono">{log.targetId}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(log.timestamp).toLocaleString("en-NG")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
