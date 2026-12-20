"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CloudinaryUploadButton } from "@/components/shared/CloudinaryUploadButton";
import { VerificationBadge } from "@/components/shared/VerificationBadge";
import type { VerificationStatus } from "@/types";

interface CandidateProfileEditorProps {
  initialData: {
    fullName: string;
    position: string;
    state: string;
    constituency: string;
    electionCycle: string;
    partyLabel: string;
    verification: VerificationStatus;
    status: string;
    bio: string;
    campaignStatement: string;
    image: string;
    imagePublicId: string;
    manifesto: string;
    website: string;
    contactEmail: string;
    socialLinks: {
      x: string;
      facebook: string;
      instagram: string;
      linkedin: string;
    };
  };
}

export function CandidateProfileEditor({
  initialData,
}: CandidateProfileEditorProps) {
  const router = useRouter();
  const [bio, setBio] = useState(initialData.bio);
  const [campaignStatement, setCampaignStatement] = useState(
    initialData.campaignStatement
  );
  const [image, setImage] = useState(initialData.image);
  const [imagePublicId, setImagePublicId] = useState(initialData.imagePublicId);
  const [manifesto, setManifesto] = useState(initialData.manifesto);
  const [website, setWebsite] = useState(initialData.website);
  const [contactEmail, setContactEmail] = useState(initialData.contactEmail);
  const [xUrl, setXUrl] = useState(initialData.socialLinks.x);
  const [fbUrl, setFbUrl] = useState(initialData.socialLinks.facebook);
  const [igUrl, setIgUrl] = useState(initialData.socialLinks.instagram);
  const [liUrl, setLiUrl] = useState(initialData.socialLinks.linkedin);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/candidate/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          campaignStatement,
          image,
          imagePublicId,
          manifesto,
          website,
          contactEmail,
          socialLinks: {
            x: xUrl,
            facebook: fbUrl,
            instagram: igUrl,
            linkedin: liUrl,
          },
        }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to update candidate profile");
        return;
      }
      toast.success("Candidate profile saved");
      router.refresh();
    } catch {
      toast.error("Unable to save candidate profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Admin-Verified Electoral Assignment (Read-Only)
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#0266FC]">
              {initialData.fullName}
            </h2>
          </div>
          <VerificationBadge verification={initialData.verification} />
        </div>
        <p className="text-sm text-slate-600">
          {initialData.partyLabel} · {initialData.position} ·{" "}
          {initialData.state} · {initialData.constituency} ·{" "}
          {initialData.electionCycle}
        </p>
        <p className="text-xs text-slate-500">
          Party affiliation, constituency, election cycle, and verification
          status are locked to prevent misrepresentation. Contact{" "}
          <span className="font-mono">enrolments@campaignner.com</span> to
          request administrative corrections.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 border-b border-slate-100 pb-6">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center">
            {image ? (
              <img
                src={image}
                alt={initialData.fullName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xl font-bold text-[#0266FC]">
                {initialData.fullName.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#0266FC]">
              Official Campaign Portrait
            </p>
            <p className="text-xs text-slate-500">
              Upload a clean portrait (PNG, JPG, or WebP up to 5MB).
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <CloudinaryUploadButton
                folder="campaignner/candidates"
                label="Upload Portrait"
                onUploaded={(asset) => {
                  setImage(asset.url);
                  setImagePublicId(asset.publicId);
                }}
              />
              {image && (
                <button
                  type="button"
                  onClick={() => {
                    setImage("");
                    setImagePublicId("");
                  }}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="campaign-statement"
            className="block text-xs font-medium text-slate-700"
          >
            Campaign Statement (Headline Summary)
          </label>
          <textarea
            id="campaign-statement"
            required
            minLength={10}
            maxLength={1500}
            rows={3}
            value={campaignStatement}
            onChange={(e) => setCampaignStatement(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="candidate-bio"
            className="block text-xs font-medium text-slate-700"
          >
            Candidate Biography
          </label>
          <textarea
            id="candidate-bio"
            required
            minLength={20}
            maxLength={5000}
            rows={5}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="candidate-manifesto"
            className="block text-xs font-medium text-slate-700"
          >
            Campaign Manifesto &amp; Policy Priorities
          </label>
          <textarea
            id="candidate-manifesto"
            maxLength={25000}
            rows={8}
            value={manifesto}
            onChange={(e) => setManifesto(e.target.value)}
            placeholder="Outline your key policy commitments across governance, economy, education, infrastructure, and security..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="candidate-website"
              className="block text-xs font-medium text-slate-700"
            >
              Official Campaign Website
            </label>
            <input
              id="candidate-website"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="candidate-email"
              className="block text-xs font-medium text-slate-700"
            >
              Public Campaign Contact Email
            </label>
            <input
              id="candidate-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="office@campaign.ng"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="social-x"
              className="block text-xs font-medium text-slate-700"
            >
              X (Twitter) URL
            </label>
            <input
              id="social-x"
              type="url"
              value={xUrl}
              onChange={(e) => setXUrl(e.target.value)}
              placeholder="https://x.com/..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="social-fb"
              className="block text-xs font-medium text-slate-700"
            >
              Facebook URL
            </label>
            <input
              id="social-fb"
              type="url"
              value={fbUrl}
              onChange={(e) => setFbUrl(e.target.value)}
              placeholder="https://facebook.com/..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="social-ig"
              className="block text-xs font-medium text-slate-700"
            >
              Instagram URL
            </label>
            <input
              id="social-ig"
              type="url"
              value={igUrl}
              onChange={(e) => setIgUrl(e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="social-li"
              className="block text-xs font-medium text-slate-700"
            >
              LinkedIn URL
            </label>
            <input
              id="social-li"
              type="url"
              value={liUrl}
              onChange={(e) => setLiUrl(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60 transition-colors"
          >
            {saving ? "Saving Profile..." : "Save Profile Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
