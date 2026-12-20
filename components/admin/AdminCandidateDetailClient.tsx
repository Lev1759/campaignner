"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ExternalLink,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { CloudinaryUploadButton } from "@/components/shared/CloudinaryUploadButton";
import {
  NIGERIAN_STATE_NAMES,
  POLITICAL_POSITIONS,
} from "@/constants/nigeria";
import type {
  CandidateStatus,
  PartyStatus,
  VerificationStatus,
} from "@/types";

export interface EditableParty {
  id: string;
  name: string;
  abbreviation: string;
  logo: string;
  logoPublicId: string;
  description: string;
  status: PartyStatus;
}

export interface EditableCandidate {
  id: string;
  fullName: string;
  slug: string;
  image: string;
  imagePublicId: string;
  bio: string;
  campaignStatement: string;
  manifesto: string;
  partyId: string;
  position: string;
  state: string;
  constituency: string;
  electionCycle: string;
  website: string;
  contactEmail: string;
  socialLinks: {
    x: string;
    facebook: string;
    instagram: string;
    linkedin: string;
  };
  status: CandidateStatus;
  verification: VerificationStatus;
  featured: boolean;
  publishingSuspended: boolean;
  endorsementCount: number;
  shareCount: number;
  serialNumber: number | null;
  age: number | null;
  gender: string;
  pwd: string;
  qualifications: string;
  runningMate: string;
  runningMateAge: number | null;
  runningMateGender: string;
  runningMatePwd: string;
  runningMateQualifications: string;
  remarks: string;
  createdAt: string | null;
  updatedAt: string | null;
}

function parseOptionalInt(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number.parseInt(trimmed, 10);
  return Number.isFinite(num) ? num : null;
}

export function AdminCandidateDetailClient({
  initialCandidate,
  initialParties,
}: {
  initialCandidate: EditableCandidate;
  initialParties: EditableParty[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<EditableCandidate>(initialCandidate);
  const [parties, setParties] = useState<EditableParty[]>(initialParties);

  const activeParty =
    parties.find((p) => p.id === form.partyId) ?? parties[0] ?? null;

  const [partyForm, setPartyForm] = useState<EditableParty>(
    activeParty ?? {
      id: "",
      name: "",
      abbreviation: "",
      logo: "",
      logoPublicId: "",
      description: "",
      status: "active",
    }
  );

  const [savingCandidate, setSavingCandidate] = useState(false);
  const [savingParty, setSavingParty] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const initials = form.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  function handleSelectParty(newPartyId: string) {
    setForm((prev) => ({ ...prev, partyId: newPartyId }));
    const found = parties.find((p) => p.id === newPartyId);
    if (found) {
      setPartyForm(found);
    }
  }

  async function handleSaveCandidate(e: React.FormEvent) {
    e.preventDefault();
    setSavingCandidate(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        slug: form.slug.trim().toLowerCase(),
        image: form.image.trim(),
        imagePublicId: form.imagePublicId.trim(),
        bio: form.bio,
        campaignStatement: form.campaignStatement,
        manifesto: form.manifesto,
        partyId: form.partyId,
        position: form.position.trim(),
        state: form.state.trim(),
        constituency: form.constituency.trim(),
        electionCycle: form.electionCycle.trim(),
        website: form.website.trim(),
        contactEmail: form.contactEmail.trim(),
        socialLinks: {
          x: form.socialLinks.x.trim(),
          facebook: form.socialLinks.facebook.trim(),
          instagram: form.socialLinks.instagram.trim(),
          linkedin: form.socialLinks.linkedin.trim(),
        },
        status: form.status,
        verification: form.verification,
        featured: form.featured,
        publishingSuspended: form.publishingSuspended,
        serialNumber: form.serialNumber,
        age: form.age,
        gender: form.gender.trim(),
        pwd: form.pwd.trim(),
        qualifications: form.qualifications.trim(),
        runningMate: form.runningMate.trim(),
        runningMateAge: form.runningMateAge,
        runningMateGender: form.runningMateGender.trim(),
        runningMatePwd: form.runningMatePwd.trim(),
        runningMateQualifications: form.runningMateQualifications.trim(),
        remarks: form.remarks.trim(),
      };

      const res = await fetch(`/api/admin/candidates/${form.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: EditableCandidate & { party?: EditableParty | null };
        error?: string;
      };

      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Failed to save candidate changes");
        return;
      }

      setForm((prev) => ({
        ...prev,
        ...json.data!,
      }));
      if (json.data.party) {
        const updatedParty = json.data.party;
        setParties((prev) =>
          prev.map((p) => (p.id === updatedParty.id ? { ...p, ...updatedParty } : p))
        );
      }

      toast.success("Candidate details updated");
      router.refresh();
    } catch {
      toast.error("Network error saving candidate");
    } finally {
      setSavingCandidate(false);
    }
  }

  async function handleSaveParty(e: React.FormEvent) {
    e.preventDefault();
    if (!partyForm.id) {
      toast.error("No political party selected");
      return;
    }

    setSavingParty(true);
    try {
      const res = await fetch(`/api/admin/parties/${partyForm.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: partyForm.name.trim(),
          abbreviation: partyForm.abbreviation.trim().toUpperCase(),
          logo: partyForm.logo.trim(),
          logoPublicId: partyForm.logoPublicId.trim(),
          description: partyForm.description.trim(),
          status: partyForm.status,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: EditableParty;
        error?: string;
      };

      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Failed to update political party");
        return;
      }

      setPartyForm(json.data);
      setParties((prev) =>
        prev.map((p) => (p.id === json.data!.id ? json.data! : p))
      );
      toast.success("Party logo and details updated");
      router.refresh();
    } catch {
      toast.error("Network error updating party");
    } finally {
      setSavingParty(false);
    }
  }

  async function handleDeleteCandidate() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/candidates/${form.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: string;
      };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to delete candidate");
        return;
      }
      toast.success("Candidate deleted");
      router.push("/admin/candidates");
      router.refresh();
    } catch {
      toast.error("Network error deleting candidate");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
            {form.fullName || "Edit Candidate"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {activeParty
              ? `${activeParty.name} (${activeParty.abbreviation})`
              : "Independent"}{" "}
            · {form.position} · {form.electionCycle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`/candidates/${form.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-3xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0266FC] hover:bg-slate-50 whitespace-nowrap"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Profile
          </a>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-3xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <button
            type="submit"
            form="candidate-detail-form"
            disabled={savingCandidate}
            className="inline-flex items-center gap-2 rounded-3xl bg-[#0266FC] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0152CC] disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {savingCandidate ? "Saving..." : "Save Candidate"}
          </button>
        </div>
      </div>

      {/* Main Split Grid: Candidate Editor + Sidebar Media/Party Controls */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Full Candidate Form */}
        <form
          id="candidate-detail-form"
          onSubmit={handleSaveCandidate}
          className="lg:col-span-8 space-y-6"
        >
          {/* Identity & Candidacy */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0266FC]">
              Identity &amp; Candidacy
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Profile Slug
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      slug: e.target.value.toLowerCase(),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Assigned Political Party
                </label>
                <select
                  value={form.partyId}
                  onChange={(e) => handleSelectParty(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.abbreviation} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Office / Position
                </label>
                <input
                  list="positions-list"
                  type="text"
                  required
                  value={form.position}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, position: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
                <datalist id="positions-list">
                  {POLITICAL_POSITIONS.map((pos) => (
                    <option key={pos} value={pos} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  State
                </label>
                <input
                  list="states-list"
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, state: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
                <datalist id="states-list">
                  <option value="NIGERIA" />
                  {NIGERIAN_STATE_NAMES.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Constituency
                </label>
                <input
                  type="text"
                  required
                  value={form.constituency}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      constituency: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Election Cycle
                </label>
                <input
                  type="text"
                  required
                  value={form.electionCycle}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      electionCycle: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Serial No.
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.serialNumber ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        serialNumber: parseOptionalInt(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Age
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={120}
                    value={form.age ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        age: parseOptionalInt(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Gender
                </label>
                <input
                  type="text"
                  value={form.gender}
                  placeholder="M / F"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, gender: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  PWD Status
                </label>
                <input
                  type="text"
                  value={form.pwd}
                  placeholder="None"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, pwd: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Qualifications
                </label>
                <input
                  type="text"
                  value={form.qualifications}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      qualifications: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Remarks
                </label>
                <input
                  type="text"
                  value={form.remarks}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, remarks: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </section>

          {/* Running Mate Details */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0266FC]">
              Running Mate (Vice-Presidential)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Running Mate Name
                </label>
                <input
                  type="text"
                  value={form.runningMate}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      runningMate: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Age
                </label>
                <input
                  type="number"
                  min={18}
                  max={120}
                  value={form.runningMateAge ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      runningMateAge: parseOptionalInt(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Gender
                </label>
                <input
                  type="text"
                  value={form.runningMateGender}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      runningMateGender: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  PWD Status
                </label>
                <input
                  type="text"
                  value={form.runningMatePwd}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      runningMatePwd: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Qualifications
                </label>
                <input
                  type="text"
                  value={form.runningMateQualifications}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      runningMateQualifications: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </section>

          {/* Profile Copy */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0266FC]">
              Campaign Copy &amp; Manifesto
            </h2>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Campaign Statement
              </label>
              <textarea
                rows={3}
                maxLength={1500}
                value={form.campaignStatement}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    campaignStatement: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Biography &amp; Public Record
              </label>
              <textarea
                rows={5}
                maxLength={5000}
                value={form.bio}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bio: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Manifesto &amp; Policy Priorities
              </label>
              <textarea
                rows={6}
                maxLength={25000}
                value={form.manifesto}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, manifesto: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </section>

          {/* Contact & Social Links */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0266FC]">
              Website, Email &amp; Social Links
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Official Website
                </label>
                <input
                  type="url"
                  placeholder="https://"
                  value={form.website}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, website: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      contactEmail: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  X (Twitter)
                </label>
                <input
                  type="url"
                  placeholder="https://x.com/..."
                  value={form.socialLinks.x}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      socialLinks: { ...prev.socialLinks, x: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Facebook
                </label>
                <input
                  type="url"
                  placeholder="https://facebook.com/..."
                  value={form.socialLinks.facebook}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      socialLinks: {
                        ...prev.socialLinks,
                        facebook: e.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Instagram
                </label>
                <input
                  type="url"
                  placeholder="https://instagram.com/..."
                  value={form.socialLinks.instagram}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      socialLinks: {
                        ...prev.socialLinks,
                        instagram: e.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  LinkedIn
                </label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/..."
                  value={form.socialLinks.linkedin}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      socialLinks: {
                        ...prev.socialLinks,
                        linkedin: e.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </section>
        </form>

        {/* Right Sidebar: Portrait, Governance, Party & Logo */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Candidate Portrait */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0266FC]">
              Candidate Portrait
            </h2>

            <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              {form.image ? (
                <img
                  src={form.image}
                  alt={form.fullName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#E3F2FD] text-4xl font-bold text-[#0266FC]">
                  {initials || "CN"}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Portrait Image URL or Path
              </label>
              <input
                type="text"
                value={form.image}
                placeholder="https://... or /images/candidates/..."
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, image: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CloudinaryUploadButton
                folder="campaignner/candidates"
                label="Upload Portrait"
                onUploaded={(asset) =>
                  setForm((prev) => ({
                    ...prev,
                    image: asset.url,
                    imagePublicId: asset.publicId,
                  }))
                }
              />
              {form.image && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      image: "",
                      imagePublicId: "",
                    }))
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </section>

          {/* Governance Controls */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0266FC]">
              Governance &amp; Status
            </h2>

            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-center">
              <div>
                <p className="text-[11px] text-slate-500">Endorsements</p>
                <p className="font-mono text-lg font-bold text-[#0266FC] tabular-nums">
                  {(form.endorsementCount ?? 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Shares</p>
                <p className="font-mono text-lg font-bold text-[#0266FC] tabular-nums">
                  {(form.shareCount ?? 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Directory Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value as CandidateStatus,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="suspended">Suspended</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Verification Badge
              </label>
              <select
                value={form.verification}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    verification: e.target.value as VerificationStatus,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              >
                <option value="unverified">Unverified</option>
                <option value="verified">Verified</option>
                <option value="revoked">Revoked</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, featured: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 accent-[#0266FC]"
              />
              Featured on Homepage
            </label>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.publishingSuspended}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    publishingSuspended: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 accent-[#0266FC]"
              />
              Suspend Publishing
            </label>
          </section>

          {/* Political Party & Logo Editor */}
          <form
            onSubmit={handleSaveParty}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-[#0266FC]">
              Party &amp; Logo Settings
            </h2>

            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {partyForm.logo ? (
                  <img
                    src={partyForm.logo}
                    alt={`${partyForm.abbreviation || "Party"} logo`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <span className="font-mono text-xs font-bold text-[#0266FC]">
                    {partyForm.abbreviation || "PTY"}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <CloudinaryUploadButton
                  folder="campaignner/parties"
                  label="Upload Party Logo"
                  onUploaded={(asset) =>
                    setPartyForm((prev) => ({
                      ...prev,
                      logo: asset.url,
                      logoPublicId: asset.publicId,
                    }))
                  }
                />
                {partyForm.logo && (
                  <button
                    type="button"
                    onClick={() =>
                      setPartyForm((prev) => ({
                        ...prev,
                        logo: "",
                        logoPublicId: "",
                      }))
                    }
                    className="ml-2 text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Party Logo URL or Path
              </label>
              <input
                type="text"
                value={partyForm.logo}
                placeholder="https://... or /images/parties/..."
                onChange={(e) =>
                  setPartyForm((prev) => ({ ...prev, logo: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Party Name
              </label>
              <input
                type="text"
                required
                value={partyForm.name}
                onChange={(e) =>
                  setPartyForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Abbreviation
                </label>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={partyForm.abbreviation}
                  onChange={(e) =>
                    setPartyForm((prev) => ({
                      ...prev,
                      abbreviation: e.target.value.toUpperCase(),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={partyForm.status}
                  onChange={(e) =>
                    setPartyForm((prev) => ({
                      ...prev,
                      status: e.target.value as PartyStatus,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Party Description
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                value={partyForm.description}
                onChange={(e) =>
                  setPartyForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={savingParty || !partyForm.id}
              className="w-full rounded-3xl bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0152CC] disabled:opacity-60 cursor-pointer"
            >
              {savingParty ? "Saving Party..." : "Save Party & Logo"}
            </button>
          </form>
        </aside>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                Delete Candidate?
              </h2>
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600">
              This will permanently remove{" "}
              <strong className="text-slate-900">{form.fullName}</strong> from
              the directory. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                disabled={deleting}
                className="rounded-3xl border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCandidate}
                disabled={deleting}
                className="rounded-3xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? "Deleting..." : "Delete Candidate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
