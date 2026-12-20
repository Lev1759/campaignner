import { requireCandidateAccess } from "@/lib/auth/session";
import { CampaignContent } from "@/models";
import {
  CandidateContentManager,
  type CandidateContentItem,
} from "@/components/candidate-portal/CandidateContentManager";

export const dynamic = "force-dynamic";

export default async function CandidateContentPage() {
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

  const docs = await CampaignContent.find({ candidateId: candidate._id })
    .sort({ createdAt: -1 })
    .lean();

  const initialItems: CandidateContentItem[] = docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    caption: d.caption,
    contentType: d.contentType,
    mediaUrl: d.mediaUrl,
    altText: d.altText,
    status: d.status,
    shareCount: d.shareCount,
    publishedAt: d.publishedAt ? d.publishedAt.toISOString() : null,
    createdAt: d.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Campaign Materials
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish official posters, policy briefs, statements, photos, and
          videos on your public candidate profile.
        </p>
      </div>

      <CandidateContentManager
        initialItems={initialItems}
        publishingSuspended={candidate.publishingSuspended}
      />
    </div>
  );
}
