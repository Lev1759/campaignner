import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { isValidObjectId } from "@/lib/utils/security";
import { Candidate, Party } from "@/models";
import {
  AdminCandidateDetailClient,
  type EditableCandidate,
  type EditableParty,
} from "@/components/admin/AdminCandidateDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminCandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isMongoConfigured() || !isValidObjectId(id)) {
    notFound();
  }

  await connectToDatabase();

  const [candidateDoc, partyDocs] = await Promise.all([
    Candidate.findById(id)
      .populate("partyId", "name abbreviation logo logoPublicId description status")
      .lean(),
    Party.find({})
      .select("name abbreviation logo logoPublicId description status")
      .sort({ abbreviation: 1 })
      .lean(),
  ]);

  if (!candidateDoc) {
    notFound();
  }

  const partyList: EditableParty[] = partyDocs.map((p) => ({
    id: String(p._id),
    name: p.name,
    abbreviation: p.abbreviation,
    logo: p.logo || "",
    logoPublicId: p.logoPublicId || "",
    description: p.description || "",
    status: p.status || "active",
  }));

  const rawParty = candidateDoc.partyId as unknown as { _id?: unknown } | string | null;
  const partyId =
    rawParty && typeof rawParty === "object" && "_id" in rawParty
      ? String(rawParty._id)
      : String(rawParty || "");

  const candidate: EditableCandidate = {
    id: String(candidateDoc._id),
    fullName: candidateDoc.fullName,
    slug: candidateDoc.slug,
    image: candidateDoc.image || "",
    imagePublicId: candidateDoc.imagePublicId || "",
    bio: candidateDoc.bio || "",
    campaignStatement: candidateDoc.campaignStatement || "",
    manifesto: candidateDoc.manifesto || "",
    partyId,
    position: candidateDoc.position,
    state: candidateDoc.state,
    constituency: candidateDoc.constituency,
    electionCycle: candidateDoc.electionCycle,
    website: candidateDoc.website || "",
    contactEmail: candidateDoc.contactEmail || "",
    socialLinks: {
      x: candidateDoc.socialLinks?.x || "",
      facebook: candidateDoc.socialLinks?.facebook || "",
      instagram: candidateDoc.socialLinks?.instagram || "",
      linkedin: candidateDoc.socialLinks?.linkedin || "",
    },
    status: candidateDoc.status || "pending",
    verification: candidateDoc.verification || "unverified",
    featured: Boolean(candidateDoc.featured),
    publishingSuspended: Boolean(candidateDoc.publishingSuspended),
    endorsementCount: Number(candidateDoc.endorsementCount ?? 0),
    shareCount: Number(candidateDoc.shareCount ?? 0),
    serialNumber: candidateDoc.serialNumber ?? null,
    age: candidateDoc.age ?? null,
    gender: candidateDoc.gender || "",
    pwd: candidateDoc.pwd || "",
    qualifications: candidateDoc.qualifications || "",
    runningMate: candidateDoc.runningMate || "",
    runningMateAge: candidateDoc.runningMateAge ?? null,
    runningMateGender: candidateDoc.runningMateGender || "",
    runningMatePwd: candidateDoc.runningMatePwd || "",
    runningMateQualifications: candidateDoc.runningMateQualifications || "",
    remarks: candidateDoc.remarks || "",
    createdAt: candidateDoc.createdAt
      ? candidateDoc.createdAt.toISOString()
      : null,
    updatedAt: candidateDoc.updatedAt
      ? candidateDoc.updatedAt.toISOString()
      : null,
  };

  return (
    <div className="space-y-6">
      <Link
        href="/admin/candidates"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0266FC]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Candidates
      </Link>

      <AdminCandidateDetailClient
        initialCandidate={candidate}
        initialParties={partyList}
      />
    </div>
  );
}
