import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, Party } from "@/models";
import { AdminCandidatesClient } from "@/components/admin/AdminCandidatesClient";

export const dynamic = "force-dynamic";

interface PopulatedPartyRef {
  _id?: unknown;
  name?: string;
  abbreviation?: string;
}

export default async function AdminCandidatesPage() {
  let initialCandidates: Array<{
    id: string;
    fullName: string;
    slug: string;
    partyName: string;
    partyAbbreviation: string;
    position: string;
    state: string;
    constituency: string;
    electionCycle: string;
    status: "pending" | "approved" | "suspended" | "archived";
    verification: "unverified" | "verified" | "revoked";
    featured: boolean;
    endorsementCount: number;
  }> = [];
  let parties: Array<{ id: string; name: string; abbreviation: string }> = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const [candDocs, partyDocs] = await Promise.all([
      Candidate.find({})
        .populate("partyId", "name abbreviation")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Party.find({ status: "active" })
        .select("name abbreviation")
        .sort({ abbreviation: 1 })
        .lean(),
    ]);

    initialCandidates = candDocs.map((c) => {
      const p = c.partyId as unknown as PopulatedPartyRef | null;
      return {
        id: String(c._id),
        fullName: c.fullName,
        slug: c.slug,
        partyName: p?.name || "Independent",
        partyAbbreviation: p?.abbreviation || "IND",
        position: c.position,
        state: c.state,
        constituency: c.constituency,
        electionCycle: c.electionCycle,
        status: c.status || "pending",
        verification: c.verification || "unverified",
        featured: Boolean(c.featured),
        endorsementCount: Number(c.endorsementCount ?? 0),
      };
    });

    parties = partyDocs.map((p) => ({
      id: String(p._id),
      name: p.name,
      abbreviation: p.abbreviation,
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Candidate Directory Governance
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add verified candidates, approve or suspend profiles, manage
          verification badges, and curate featured listings.
        </p>
      </div>

      <AdminCandidatesClient
        initialCandidates={initialCandidates}
        parties={parties}
      />
    </div>
  );
}
