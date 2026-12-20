"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { CloudinaryUploadButton } from "@/components/shared/CloudinaryUploadButton";
import type { PartyStatus } from "@/types";

export interface AdminPartyRow {
  id: string;
  name: string;
  abbreviation: string;
  logo?: string;
  description: string;
  status: PartyStatus;
}

export function AdminPartiesClient({
  initialParties,
}: {
  initialParties: AdminPartyRow[];
}) {
  const router = useRouter();
  const [parties, setParties] = useState<AdminPartyRow[]>(initialParties);
  const [name, setName] = useState("");
  const [abbreviation, setAbbreviation] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [logoPublicId, setLogoPublicId] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/parties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          abbreviation: abbreviation.toUpperCase(),
          logo,
          logoPublicId,
          description,
          status: "active",
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { id: string };
        error?: string;
      };
      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Failed to create party");
        return;
      }

      setParties((prev) => [
        {
          id: json.data!.id,
          name,
          abbreviation: abbreviation.toUpperCase(),
          logo: logo || undefined,
          description,
          status: "active",
        },
        ...prev,
      ]);
      setName("");
      setAbbreviation("");
      setDescription("");
      setLogo("");
      setLogoPublicId("");
      toast.success("Political party created");
      router.refresh();
    } catch {
      toast.error("Network error creating party");
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus(party: AdminPartyRow) {
    const nextStatus: PartyStatus =
      party.status === "active" ? "inactive" : "active";
    try {
      const res = await fetch(`/api/admin/parties/${party.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to update party");
        return;
      }
      setParties((prev) =>
        prev.map((p) => (p.id === party.id ? { ...p, status: nextStatus } : p))
      );
      toast.success(`Party marked ${nextStatus}`);
      router.refresh();
    } catch {
      toast.error("Unable to update party status");
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#0266FC]" />
          <h2 className="text-base font-semibold text-[#0266FC]">
            Register Political Party
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2 space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Party Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. All Progressives Congress"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Abbreviation
            </label>
            <input
              type="text"
              required
              maxLength={20}
              value={abbreviation}
              onChange={(e) => setAbbreviation(e.target.value.toUpperCase())}
              placeholder="APC"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-700">
            Description (Optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-3">
            <CloudinaryUploadButton
              folder="campaignner/parties"
              label="Upload Party Logo"
              onUploaded={(asset) => {
                setLogo(asset.url);
                setLogoPublicId(asset.publicId);
              }}
            />
            {logo && (
              <span className="text-xs font-medium text-emerald-700">
                Logo uploaded
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={creating}
            className="rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60"
          >
            {creating ? "Creating..." : "Create Party"}
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {parties.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No political parties created in the database yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Party</th>
                  <th className="px-4 py-3">Abbreviation</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {parties.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.logo && (
                          <img
                            src={p.logo}
                            alt={p.abbreviation}
                            referrerPolicy="no-referrer"
                            className="h-7 w-7 rounded object-contain border border-slate-200"
                          />
                        )}
                        <div>
                          <p className="font-medium text-[#0266FC]">{p.name}</p>
                          {p.description && (
                            <p className="text-xs text-slate-500">
                              {p.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0266FC]">
                      {p.abbreviation}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          p.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(p)}
                        className="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {p.status === "active" ? "Deactivate" : "Activate"}
                      </button>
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
