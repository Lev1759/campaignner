import { requireCandidateAccess } from "@/lib/auth/session";
import { Party } from "@/models";
import { CandidateProfileEditor } from "@/components/candidate-portal/CandidateProfileEditor";

export const dynamic = "force-dynamic";

export default async function CandidateProfilePage() {
  let candidate = null;
  try {
    const access = await requireCandidateAccess();
    candidate = access.candidate;
  } catch {
    candidate = null;
  }

  if (!candidate) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
        No candidate profile is assigned to this account.
      </div>
    );
  }

  const party = candidate.partyId
    ? await Party.findById(candidate.partyId).select("name abbreviation").lean()
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Manage Campaign Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your biography, campaign statement, manifesto, and verified links
          up to date for voters.
        </p>
      </div>

      <CandidateProfileEditor
        initialData={{
          fullName: candidate.fullName,
          position: candidate.position,
          state: candidate.state,
          constituency: candidate.constituency,
          electionCycle: candidate.electionCycle,
          partyLabel: party
            ? `${party.name} (${party.abbreviation})`
            : "Independent",
          verification: candidate.verification,
          status: candidate.status,
          bio: candidate.bio || "",
          campaignStatement: candidate.campaignStatement || "",
          image: candidate.image || "",
          imagePublicId: candidate.imagePublicId || "",
          manifesto: candidate.manifesto || "",
          website: candidate.website || "",
          contactEmail: candidate.contactEmail || "",
          socialLinks: {
            x: candidate.socialLinks?.x || "",
            facebook: candidate.socialLinks?.facebook || "",
            instagram: candidate.socialLinks?.instagram || "",
            linkedin: candidate.socialLinks?.linkedin || "",
          },
        }}
      />
    </div>
  );
}
