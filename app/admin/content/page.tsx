import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CampaignContent } from "@/models";
import {
  AdminContentClient,
  type AdminContentRow,
} from "@/components/admin/AdminContentClient";

export const dynamic = "force-dynamic";

interface PopulatedCandidateRef {
  _id?: unknown;
  fullName?: string;
  publishingSuspended?: boolean;
}

export default async function AdminContentPage() {
  let initialItems: AdminContentRow[] = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await CampaignContent.find({})
      .populate("candidateId", "fullName publishingSuspended")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    initialItems = docs.map((c) => {
      const cand = c.candidateId as unknown as PopulatedCandidateRef | null;
      return {
        id: String(c._id),
        title: c.title,
        caption: c.caption || "",
        contentType: c.contentType,
        mediaUrl: c.mediaUrl,
        status: c.status,
        shareCount: c.shareCount,
        candidateName: cand?.fullName || "Unknown Candidate",
        candidatePublishingSuspended: cand?.publishingSuspended ?? false,
        createdAt: c.createdAt.toISOString(),
      };
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Content Moderation
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review published campaign posters, statements, and media assets, and
          enforce platform civic standards.
        </p>
      </div>

      <AdminContentClient initialItems={initialItems} />
    </div>
  );
}
