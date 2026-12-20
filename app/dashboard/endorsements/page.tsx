import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Endorsement } from "@/models";
import {
  CitizenEndorsementsClient,
  type CitizenEndorsementRow,
} from "@/components/dashboard/CitizenEndorsementsClient";

export const dynamic = "force-dynamic";

export default async function CitizenEndorsementsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  let rows: CitizenEndorsementRow[] = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await Endorsement.find({
      userId: new mongoose.Types.ObjectId(user.id),
    })
      .populate({
        path: "candidateId",
        select: "fullName slug image position state constituency partyId",
        populate: { path: "partyId", select: "abbreviation" },
      })
      .sort({ updatedAt: -1 })
      .lean();

    rows = docs.map((d) => {
      const c = d.candidateId as unknown as {
        _id: mongoose.Types.ObjectId;
        fullName: string;
        slug: string;
        image?: string;
        position: string;
        state: string;
        constituency: string;
        partyId?: { abbreviation?: string };
      } | null;

      return {
        id: String(d._id),
        status: d.status,
        endorsedAt: d.endorsedAt.toISOString(),
        withdrawnAt: d.withdrawnAt ? d.withdrawnAt.toISOString() : null,
        candidate: c
          ? {
              id: String(c._id),
              fullName: c.fullName,
              slug: c.slug,
              image: c.image,
              position: c.position,
              state: c.state,
              constituency: c.constituency,
              partyAbbreviation: c.partyId?.abbreviation || "IND",
            }
          : null,
      };
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          My Endorsements
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your active and withdrawn candidate endorsements.
        </p>
      </div>

      <CitizenEndorsementsClient initialRows={rows} />
    </div>
  );
}
