"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

interface ElectionCycleItem {
  name: string;
  year: number;
  isActive: boolean;
}

interface AdminSettingsClientProps {
  initialSettings: {
    platformName: string;
    officialContactEmail: string;
    candidateEnrolmentEmail: string;
    supportEmail: string;
    referralAttributionWindowDays: number;
    requireVerificationForPublicDirectory: boolean;
    homepageAnnouncement: string;
    whyVerificationMatters: string;
    electionCycles: ElectionCycleItem[];
  };
}

export function AdminSettingsClient({
  initialSettings,
}: AdminSettingsClientProps) {
  const router = useRouter();
  const [platformName, setPlatformName] = useState(initialSettings.platformName);
  const [officialContactEmail, setOfficialContactEmail] = useState(
    initialSettings.officialContactEmail
  );
  const [candidateEnrolmentEmail, setCandidateEnrolmentEmail] = useState(
    initialSettings.candidateEnrolmentEmail
  );
  const [supportEmail, setSupportEmail] = useState(initialSettings.supportEmail);
  const [windowDays, setWindowDays] = useState(
    initialSettings.referralAttributionWindowDays
  );
  const [requireVerification, setRequireVerification] = useState(
    initialSettings.requireVerificationForPublicDirectory
  );
  const [announcement, setAnnouncement] = useState(
    initialSettings.homepageAnnouncement
  );
  const [verificationCopy, setVerificationCopy] = useState(
    initialSettings.whyVerificationMatters
  );
  const [cycles, setCycles] = useState<ElectionCycleItem[]>(
    initialSettings.electionCycles
  );
  const [newCycleName, setNewCycleName] = useState("");
  const [newCycleYear, setNewCycleYear] = useState(2027);
  const [saving, setSaving] = useState(false);

  function addCycle() {
    if (!newCycleName.trim()) return;
    setCycles((prev) => [
      ...prev,
      { name: newCycleName.trim(), year: Number(newCycleYear), isActive: true },
    ]);
    setNewCycleName("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (cycles.length === 0) {
      toast.error("At least one election cycle is required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platformName,
          officialContactEmail,
          candidateEnrolmentEmail,
          supportEmail,
          referralAttributionWindowDays: Number(windowDays),
          requireVerificationForPublicDirectory: requireVerification,
          homepageAnnouncement: announcement,
          whyVerificationMatters: verificationCopy,
          electionCycles: cycles,
        }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to update settings");
        return;
      }
      toast.success("Platform settings saved");
      router.refresh();
    } catch {
      toast.error("Network error saving settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0266FC]">
          General &amp; Contact Configuration
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Platform Name
            </label>
            <input
              type="text"
              required
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Referral Attribution Window (Days)
            </label>
            <input
              type="number"
              min={1}
              max={90}
              required
              value={windowDays}
              onChange={(e) => setWindowDays(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Official Contact Email
            </label>
            <input
              type="email"
              required
              value={officialContactEmail}
              onChange={(e) => setOfficialContactEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Candidate Enrolment Email
            </label>
            <input
              type="email"
              required
              value={candidateEnrolmentEmail}
              onChange={(e) => setCandidateEnrolmentEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Support Email
            </label>
            <input
              type="email"
              required
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
          <input
            type="checkbox"
            checked={requireVerification}
            onChange={(e) => setRequireVerification(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0266FC]"
          />
          <span className="text-xs leading-relaxed text-slate-700">
            Require administrative verification before a candidate profile
            appears in the public directory.
          </span>
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0266FC]">
          Public Messaging &amp; Announcements
        </h2>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-700">
            Homepage Announcement Banner (Leave blank to hide)
          </label>
          <input
            type="text"
            maxLength={500}
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            placeholder="Optional election cycle notice..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-700">
            &ldquo;Why Verification Matters&rdquo; Copy
          </label>
          <textarea
            rows={3}
            maxLength={1000}
            required
            value={verificationCopy}
            onChange={(e) => setVerificationCopy(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0266FC]">
          Election Cycles
        </h2>
        <div className="space-y-2">
          {cycles.map((cycle, idx) => (
            <div
              key={`${cycle.name}-${idx}`}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
            >
              <div>
                <span className="font-medium text-[#0266FC]">{cycle.name}</span>
                <span className="ml-2 font-mono text-xs text-slate-500">
                  ({cycle.year})
                </span>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cycle.isActive}
                    onChange={(e) =>
                      setCycles((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, isActive: e.target.checked } : c
                        )
                      )
                    }
                  />
                  Active
                </label>
                {cycles.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setCycles((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-red-600 hover:text-red-800"
                    aria-label={`Remove ${cycle.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <input
            type="text"
            value={newCycleName}
            onChange={(e) => setNewCycleName(e.target.value)}
            placeholder="Cycle name (e.g. 2027 General Elections)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
          <input
            type="number"
            min={2020}
            max={2100}
            value={newCycleYear}
            onChange={(e) => setNewCycleYear(Number(e.target.value))}
            className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900"
          />
          <button
            type="button"
            onClick={addCycle}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Cycle
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60"
      >
        {saving ? "Saving Settings..." : "Save Platform Settings"}
      </button>
    </form>
  );
}
