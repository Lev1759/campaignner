"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, FileText, Search, Trash2 } from "lucide-react";
import { candidateApplicationSchema } from "@/lib/validation/schemas";
import { CloudinaryUploadButton } from "@/components/shared/CloudinaryUploadButton";
import {
  NIGERIAN_STATE_NAMES,
  POLITICAL_PARTIES_DEFAULT,
  POLITICAL_POSITIONS,
} from "@/constants/nigeria";
import type { PublicPartyDTO, SupportingDocument } from "@/types";
import type { z } from "zod";

type FormValues = z.input<typeof candidateApplicationSchema>;

interface CandidateEnrolmentFormProps {
  parties: PublicPartyDTO[];
  electionCycles: string[];
  initialRef?: string;
}

export function CandidateEnrolmentForm({
  parties,
  electionCycles,
  initialRef,
}: CandidateEnrolmentFormProps) {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [documents, setDocuments] = useState<SupportingDocument[]>([]);

  // Application status lookup state
  const [lookupRef, setLookupRef] = useState(initialRef || "");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResult, setLookupResult] = useState<{
    reference: string;
    applicantName: string;
    position: string;
    state: string;
    status: string;
    submittedAt: string;
  } | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const partyOptions =
    parties.length > 0
      ? parties.map((p) => ({
          id: p.id,
          label: `${p.abbreviation} — ${p.name}`,
          value: p.abbreviation,
        }))
      : POLITICAL_PARTIES_DEFAULT.map((p) => ({
          id: "",
          label: `${p.abbreviation} — ${p.name}`,
          value: p.abbreviation,
        }));

  const form = useForm<FormValues>({
    resolver: zodResolver(candidateApplicationSchema),
    defaultValues: {
      applicantName: "",
      email: "",
      phone: "",
      partyName: "",
      partyId: "",
      position: "",
      state: "",
      constituency: "",
      electionCycle: electionCycles[0] || "2027 General Elections",
      website: "",
      introduction: "",
      additionalInformation: "",
      supportingDocuments: [],
      consent: false as unknown as true,
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      const selectedParty = partyOptions.find(
        (p) => p.value === values.partyName
      );
      const res = await fetch("/api/candidate-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          partyId: selectedParty?.id || undefined,
          supportingDocuments: documents,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { reference: string };
        error?: string;
      };
      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Failed to submit application");
        return;
      }

      setSubmittedRef(json.data.reference);
      toast.success(
        `Application submitted! Reference: ${json.data.reference}`
      );
      form.reset();
      setDocuments([]);
    } catch {
      toast.error("Network error submitting application");
    }
  }

  async function handleStatusLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!lookupRef.trim() || !lookupEmail.trim()) {
      toast.error("Enter both your application reference and email.");
      return;
    }
    setLookupLoading(true);
    setLookupResult(null);
    try {
      const res = await fetch(
        `/api/candidate-applications/status?ref=${encodeURIComponent(
          lookupRef.trim()
        )}&email=${encodeURIComponent(lookupEmail.trim())}`
      );
      const json = (await res.json()) as {
        success: boolean;
        data?: {
          reference: string;
          applicantName: string;
          position: string;
          state: string;
          status: string;
          submittedAt: string;
        };
        error?: string;
      };
      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "No matching application found");
        return;
      }
      setLookupResult(json.data);
    } catch {
      toast.error("Failed to check application status");
    } finally {
      setLookupLoading(false);
    }
  }

  return (
    <div className="space-y-10">
      {submittedRef ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 space-y-4">
          <div className="flex items-center gap-2 text-emerald-900 font-semibold text-lg">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            Candidate Enrolment Application Submitted
          </div>
          <p className="text-sm text-emerald-900 leading-relaxed">
            Your application has been saved for administrative verification
            review, and an acknowledgement email has been dispatched.
          </p>
          <div className="rounded-lg border border-emerald-200 bg-white p-4 inline-block">
            <p className="text-xs text-slate-500">Application Reference</p>
            <p className="text-lg font-mono font-bold text-[#0266FC]">
              {submittedRef}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setSubmittedRef(null)}
              className="text-sm font-medium text-[#0266FC] hover:underline"
            >
              Submit another application
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-[#0266FC]">
              Online Candidate Enrolment Form
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              All candidate profiles undergo manual verification by Campaignner
              administrators before public publication.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                {...form.register("applicantName")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              />
              {form.formState.errors.applicantName && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.applicantName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                {...form.register("email")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              />
              {form.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                placeholder="+234..."
                {...form.register("phone")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              />
              {form.formState.errors.phone && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Political Party *
              </label>
              <select
                {...form.register("partyName")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              >
                <option value="">Select political party</option>
                {partyOptions.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              {form.formState.errors.partyName && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.partyName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Political Position *
              </label>
              <select
                {...form.register("position")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              >
                <option value="">Select office contested</option>
                {POLITICAL_POSITIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>
              {form.formState.errors.position && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.position.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                State *
              </label>
              <select
                {...form.register("state")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              >
                <option value="">Select state</option>
                {NIGERIAN_STATE_NAMES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {form.formState.errors.state && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Constituency *
              </label>
              <input
                type="text"
                placeholder="e.g., Lagos Central Senatorial District"
                {...form.register("constituency")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              />
              {form.formState.errors.constituency && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.constituency.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Election Cycle *
              </label>
              <select
                {...form.register("electionCycle")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
              >
                {electionCycles.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Campaign Website (Optional)
            </label>
            <input
              type="url"
              placeholder="https://..."
              {...form.register("website")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
            />
            {form.formState.errors.website && (
              <p className="mt-1 text-xs text-red-600">
                {form.formState.errors.website.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Candidate Introduction *
            </label>
            <textarea
              rows={4}
              placeholder="Provide an overview of your candidacy, public record, and key priorities."
              {...form.register("introduction")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
            />
            {form.formState.errors.introduction && (
              <p className="mt-1 text-xs text-red-600">
                {form.formState.errors.introduction.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Additional Information (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Party nomination reference, campaign coordinator contact, or verification notes."
              {...form.register("additionalInformation")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
            />
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Supporting Documents (Optional)
                </p>
                <p className="text-xs text-slate-500">
                  Upload party nomination proof or official ID (PDF, JPG, PNG —
                  max 10MB).
                </p>
              </div>
              <CloudinaryUploadButton
                folder="campaignner/applications"
                resourceType="auto"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                maxSizeMb={10}
                label="Upload Document"
                onUploaded={(asset) =>
                  setDocuments((prev) => [
                    ...prev,
                    {
                      name: asset.originalFilename,
                      url: asset.url,
                      publicId: asset.publicId,
                      resourceType: asset.resourceType,
                    },
                  ])
                }
              />
            </div>

            {documents.length > 0 && (
              <ul className="space-y-2">
                {documents.map((doc, idx) => (
                  <li
                    key={`${doc.url}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-800 truncate">
                      <FileText className="h-3.5 w-3.5 text-[#0266FC] shrink-0" />
                      {doc.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDocuments((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove document"
                      className="text-slate-500 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-1">
            <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                {...form.register("consent")}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0266FC]"
              />
              <span>
                I confirm that the information provided is accurate and consent
                to Campaignner processing this application for candidate
                verification and public profile publication.
              </span>
            </label>
            {form.formState.errors.consent && (
              <p className="text-xs text-red-600">
                {form.formState.errors.consent.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="rounded-lg bg-[#0266FC] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-50 transition-colors"
          >
            {form.formState.isSubmitting
              ? "Submitting Application..."
              : "Submit Enrolment Application"}
          </button>
        </form>
      )}

      {/* Application status lookup */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0266FC]">
            Check Existing Application Status
          </h2>
          <p className="text-xs text-slate-600">
            Enter your reference number and application email to view review
            progress.
          </p>
        </div>

        <form
          onSubmit={handleStatusLookup}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <input
            type="text"
            value={lookupRef}
            onChange={(e) => setLookupRef(e.target.value)}
            placeholder="Reference (e.g. CMP-2026-A1B2C3)"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono focus:border-[#0266FC] focus:outline-none"
          />
          <input
            type="email"
            value={lookupEmail}
            onChange={(e) => setLookupEmail(e.target.value)}
            placeholder="Application Email"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0266FC] focus:outline-none"
          />
          <button
            type="submit"
            disabled={lookupLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0266FC] hover:bg-slate-50"
          >
            <Search className="h-4 w-4 text-[#0266FC]" />
            {lookupLoading ? "Checking..." : "Check Status"}
          </button>
        </form>

        {lookupResult && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-1">
            <p className="font-semibold text-[#0266FC]">
              {lookupResult.applicantName} ({lookupResult.reference})
            </p>
            <p className="text-slate-600">
              {lookupResult.position} · {lookupResult.state}
            </p>
            <p className="text-slate-800">
              Current Status:{" "}
              <span className="font-semibold capitalize">
                {lookupResult.status.replace(/_/g, " ")}
              </span>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
