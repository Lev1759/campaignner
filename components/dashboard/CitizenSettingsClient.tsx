"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";

interface CitizenSettingsClientProps {
  initialName: string;
  email: string;
  provider: string;
  role: string;
  createdAt: string;
  initialAllowAnalytics: boolean;
}

export function CitizenSettingsClient({
  initialName,
  email,
  provider,
  role,
  createdAt,
  initialAllowAnalytics,
}: CitizenSettingsClientProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [allowAnalytics, setAllowAnalytics] = useState(initialAllowAnalytics);
  const [saving, setSaving] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          allowAnonymousAnalytics: allowAnalytics,
        }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to save settings");
        return;
      }
      toast.success("Account settings updated");
      router.refresh();
    } catch {
      toast.error("Unable to save settings");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirmText.trim().toUpperCase() !== "DELETE") {
      toast.error("Type DELETE to confirm account deletion");
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch("/api/users/me", { method: "DELETE" });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to process deletion request");
        return;
      }
      toast.success("Your account has been anonymized and deleted");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Network error while deleting account");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <h2 className="text-base font-semibold text-[#0266FC]">
          Profile &amp; Privacy Preferences
        </h2>

        <div className="space-y-1.5">
          <label
            htmlFor="citizen-name"
            className="block text-xs font-medium text-slate-700"
          >
            Display Name
          </label>
          <input
            id="citizen-name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
          <div>
            <p className="text-slate-500">Email Address</p>
            <p className="mt-0.5 font-medium text-[#0266FC]">{email}</p>
          </div>
          <div>
            <p className="text-slate-500">Sign-In Provider</p>
            <p className="mt-0.5 font-medium text-[#0266FC] uppercase">
              {provider}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Account Role</p>
            <p className="mt-0.5 font-medium text-[#0266FC] capitalize">
              {role}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Member Since</p>
            <p className="mt-0.5 font-mono text-[#0266FC]">
              {new Date(createdAt).toLocaleDateString("en-NG", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={allowAnalytics}
            onChange={(e) => setAllowAnalytics(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0266FC] focus:ring-[#0266FC]"
          />
          <span className="text-xs leading-relaxed text-slate-600">
            Allow Campaignner to include my anonymized civic interactions in
            aggregate public platform transparency metrics.
          </span>
        </label>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60 transition-colors"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-red-200 bg-white p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <h2 className="text-base font-semibold text-red-700">
              Delete &amp; Anonymize Account
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Requesting account deletion immediately withdraws any active
              endorsements, updates candidate totals, and anonymizes your
              personal information in accordance with Nigeria Data Protection
              Act (NDPA) principles. This action cannot be undone.
            </p>
          </div>
        </div>

        {!confirmDeleteOpen ? (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="rounded-lg border border-red-300 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
          >
            Request Account Deletion
          </button>
        ) : (
          <div className="rounded-lg border border-red-200 bg-red-50/50 p-4 space-y-3">
            <label
              htmlFor="delete-confirm"
              className="block text-xs font-medium text-red-800"
            >
              Type DELETE below to permanently anonymize your account:
            </label>
            <input
              id="delete-confirm"
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full rounded-lg border border-red-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none"
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Processing..." : "Confirm Account Deletion"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteOpen(false);
                  setDeleteConfirmText("");
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
