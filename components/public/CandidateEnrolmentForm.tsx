"use client";

import { useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, FileText, Search, Trash2 } from "lucide-react";
import { candidateApplicationSchema } from "@/lib/validation/schemas";
import { normalizeOptionalHttpUrl } from "@/lib/utils/url";
import { CloudinaryUploadButton } from "@/components/shared/CloudinaryUploadButton";
import {
  NIGERIAN_STATE_NAMES,
  POLITICAL_PARTIES_DEFAULT,
  POLITICAL_POSITIONS,
} from "@/constants/nigeria";
import type { PublicPartyDTO, SupportingDocument } from "@/types";
import type { z } from "zod";

type FormValues = z.input<typeof candidateApplicationSchema>;

const FIELD_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0266FC] focus:ring-2 focus:ring-[#0266FC]/15 focus:outline-none";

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
  const defaultCycle = electionCycles[0] || "2027 General Elections";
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
          id: p.abbreviation,
          label: `${p.abbreviation} — ${p.name}`,
          value: p.abbreviation,
        }));

  const emptyDefaults: FormValues = {
    applicantName: "",
    email: "",
    phone: "",
    partyName: "",
    partyId: "",
    position: "",
    state: "",
    constituency: "",
    electionCycle: defaultCycle,
    website: "",
    introduction: "",
    additionalInformation: "",
    supportingDocuments: [],
    consent: false as unknown as true,
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(candidateApplicationSchema),
    defaultValues: emptyDefaults,
  });

  async function onSubmit(values: FormValues) {
    try {
      const selectedParty = partyOptions.find(
        (p) => p.value === values.partyName
      );
      const normalizedWebsite = values.website?.trim()
        ? normalizeOptionalHttpUrl(values.website)
        : "";

      const res = await fetch("/api/candidate-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          website: normalizedWebsite,
          partyId: selectedParty?.id || undefined,
          supportingDocuments: documents,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { reference: string };
        error?: string;
        errors?: Record<string, string[]>;
      };
      if (!res.ok || !json.success || !json.data) {
        if (json.errors) {
          for (const [field, messages] of Object.entries(json.errors)) {
            if (messages?.[0]) {
              form.setError(field as Path<FormValues>, {
                type: "server",
                message: messages[0],
              });
            }
          }
        }
        toast.error(json.error || "Failed to submit application");
        return;
      }

      setSubmittedRef(json.data.reference);
      toast.success(
        `Application submitted! Reference: ${json.data.reference}`
      );
      form.reset(emptyDefaults);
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
    <div className="space-y-10 text-slate-900">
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
              className="text-sm font-medium text-[#0266FC] hover:underline cursor-pointer"
            >
              Submit another application
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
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
              <label
                htmlFor="enrol-name"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Full Name *
              </label>
              <input
                id="enrol-name"
                type="text"
                placeholder="Enter your full legal name"
                {...form.register("applicantName")}
                className={FIELD_CLASS}
              />
              {form.formState.errors.applicantName && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.applicantName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="enrol-email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email Address *
              </label>
              <input
                id="enrol-email"
                type="email"
                placeholder="name@example.com"
                {...form.register("email")}
                className={FIELD_CLASS}
              />
              {form.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="enrol-phone"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Phone Number *
              </label>
              <input
                id="enrol-phone"
                type="tel"
                placeholder="+234..."
                {...form.register("phone")}
                className={FIELD_CLASS}
              />
              {form.formState.errors.phone && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="enrol-party"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Political Party *
              </label>
              <select
                id="enrol-party"
                {...form.register("partyName")}
                className={FIELD_CLASS}
              >
                <option value="">Select political party</option>
                {partyOptions.map((p) => (
                  <option key={p.id || p.value} value={p.value}>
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
              <label
                htmlFor="enrol-position"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Political Position *
              </label>
              <select
                id="enrol-position"
                {...form.register("position")}
                className={FIELD_CLASS}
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
              <label
                htmlFor="enrol-state"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                State *
              </label>
              <select
                id="enrol-state"
                {...form.register("state")}
                className={FIELD_CLASS}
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
              <label
                htmlFor="enrol-constituency"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Constituency *
              </label>
              <input
                id="enrol-constituency"
                type="text"
                placeholder="e.g., Lagos Central Senatorial District"
                {...form.register("constituency")}
                className={FIELD_CLASS}
              />
              {form.formState.errors.constituency && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.constituency.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="enrol-cycle"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Election Cycle *
              </label>
              <select
                id="enrol-cycle"
                {...form.register("electionCycle")}
                className={FIELD_CLASS}
              >
                {electionCycles.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {form.formState.errors.electionCycle && (
                <p className="mt-1 text-xs text-red-600">
                  {form.formState.errors.electionCycle.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="enrol-website"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Campaign Website (Optional)
            </label>
            <input
              id="enrol-website"
              type="text"
              inputMode="url"
              placeholder="https://mycampaign.com or mycampaign.com"
              {...form.register("website")}
              className={FIELD_CLASS}
            />
            <p className="mt-1 text-xs text-slate-500">
              Leave blank if you do not have a campaign website yet.
            </p>
            {form.formState.errors.website && (
              <p className="mt-1 text-xs text-red-600">
                {form.formState.errors.website.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="enrol-intro"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Candidate Introduction *
            </label>
            <textarea
              id="enrol-intro"
              rows={4}
              placeholder="Provide an overview of your candidacy, public record, and key priorities."
              {...form.register("introduction")}
              className={FIELD_CLASS}
            />
            {form.formState.errors.introduction && (
              <p className="mt-1 text-xs text-red-600">
                {form.formState.errors.introduction.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="enrol-additional"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Additional Information (Optional)
            </label>
            <textarea
              id="enrol-additional"
              rows={3}
              placeholder="Party nomination reference, campaign coordinator contact, or verification notes."
              {...form.register("additionalInformation")}
              className={FIELD_CLASS}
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
                      className="text-slate-500 hover:text-red-600 cursor-pointer"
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
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0266FC] accent-[#0266FC]"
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
            className="rounded-lg bg-[#0266FC] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-50 transition-colors cursor-pointer"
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
          noValidate
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <input
            type="text"
            value={lookupRef}
            onChange={(e) => setLookupRef(e.target.value)}
            placeholder="Reference (e.g. CMP-2026-A1B2C3)"
            aria-label="Application reference"
            className={`${FIELD_CLASS} font-mono`}
          />
          <input
            type="email"
            value={lookupEmail}
            onChange={(e) => setLookupEmail(e.target.value)}
            placeholder="Application Email"
            aria-label="Application email"
            className={FIELD_CLASS}
          />
          <button
            type="submit"
            disabled={lookupLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#0266FC] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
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
