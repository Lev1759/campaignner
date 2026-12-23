"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, ShieldAlert } from "lucide-react";

interface InvitationPreview {
  reference: string;
  applicantName: string;
  expectedEmailHint: string;
  position: string;
  state: string;
  partyName: string;
  expiresAt: string;
}

interface CandidateOnboardingClientProps {
  token: string | null;
  currentUserEmail: string | null;
}

export function CandidateOnboardingClient({
  token,
  currentUserEmail,
}: CandidateOnboardingClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(token));
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [error, setError] = useState<string | null>(
    token ? null : "An invitation token is required to claim candidate access."
  );
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetch(`/api/candidate/onboarding?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const json = (await res.json()) as {
          success: boolean;
          data?: InvitationPreview;
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !json.success || !json.data) {
          setError(json.error || "Invalid or expired onboarding link");
        } else {
          setPreview(json.data);
          setError(null);
        }
      })
      .catch(() => {
        if (active) {
          setError("Unable to verify onboarding invitation right now.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleClaim() {
    if (!token) return;
    setClaiming(true);
    try {
      const res = await fetch("/api/candidate/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { activated: boolean; candidateSlug?: string };
        error?: string;
      };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Unable to activate candidate profile");
        return;
      }
      toast.success("Candidate portal access activated");
      router.push("/candidate/dashboard");
      router.refresh();
    } catch {
      toast.error("Network error while activating candidate access");
    } finally {
      setClaiming(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Verifying your onboarding invitation...
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-600" />
        <h1 className="text-xl font-bold text-[#0266FC]">
          Onboarding Invitation Unavailable
        </h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          {error || "This invitation link is invalid, expired, or already used."}{" "}
          If your application was already approved, ask a Campaignner
          administrator to resend a fresh onboarding link.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/candidate-enrolment"
            className="rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0152CC]"
          >
            Submit Candidate Enrolment
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Contact Enrolment Desk
          </Link>
        </div>
      </div>
    );
  }

  const signInRedirect = `/sign-in?redirect_url=${encodeURIComponent(
    `/candidate/onboarding?token=${token || ""}`
  )}`;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-6">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-[#0266FC]" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#0266FC]">
            Approved Candidate Invitation
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#0266FC]">
            Activate Your Candidate Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Reference{" "}
            <span className="font-mono font-semibold text-[#0266FC]">
              {preview.reference}
            </span>{" "}
            has been approved by Campaignner administrators.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
        <div>
          <p className="text-xs text-slate-500">Candidate Name</p>
          <p className="font-semibold text-[#0266FC]">{preview.applicantName}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Approved Email Match</p>
          <p className="font-mono text-xs font-medium text-[#0266FC]">
            {preview.expectedEmailHint}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Position &amp; State</p>
          <p className="font-medium text-[#0266FC]">
            {preview.position} · {preview.state}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Political Party</p>
          <p className="font-medium text-[#0266FC]">{preview.partyName}</p>
        </div>
      </div>

      {!currentUserEmail ? (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-[#E3F2FD]/40 p-5">
          <p className="text-sm text-slate-700">
            Please sign in using Google, Facebook, or X with the approved email
            address (
            <span className="font-mono font-medium">
              {preview.expectedEmailHint}
            </span>
            ) to bind your account to this candidate profile.
          </p>
          <Link
            href={signInRedirect}
            className="inline-flex items-center rounded-lg bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC]"
          >
            Sign In to Claim Candidate Access
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Signed in as{" "}
            <span className="font-mono font-semibold text-[#0266FC]">
              {currentUserEmail}
            </span>
            . Claiming this invitation grants you Candidate Portal permissions to
            manage your biography, manifesto, and official campaign materials.
          </p>
          <button
            type="button"
            disabled={claiming}
            onClick={handleClaim}
            className="rounded-lg bg-[#0266FC] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60 transition-colors"
          >
            {claiming ? "Activating Profile..." : "Activate Candidate Portal"}
          </button>
        </div>
      )}
    </div>
  );
}
