import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Party } from "@/models";
import {
  AdminPartiesClient,
  type AdminPartyRow,
} from "@/components/admin/AdminPartiesClient";

export const dynamic = "force-dynamic";

export default async function AdminPartiesPage() {
  let initialParties: AdminPartyRow[] = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await Party.find({}).sort({ abbreviation: 1 }).lean();
    initialParties = docs.map((p) => ({
      id: String(p._id),
      name: p.name,
      abbreviation: p.abbreviation,
      logo: p.logo,
      description: p.description || "",
      status: p.status,
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Political Parties
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Maintain recognized Nigerian political parties, official logos, and
          active directory status.
        </p>
      </div>

      <AdminPartiesClient initialParties={initialParties} />
    </div>
  );
}
