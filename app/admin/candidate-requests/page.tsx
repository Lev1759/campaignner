import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { CandidateApplication } from "@/models";
import {
  AdminApplicationsClient,
  type AdminApplicationRow,
} from "@/components/admin/AdminApplicationsClient";

export const dynamic = "force-dynamic";

export default async function AdminCandidateRequestsPage() {
  let initialApplications: AdminApplicationRow[] = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await CandidateApplication.find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    initialApplications = docs.map((a) => ({
      id: String(a._id),
      reference: a.reference,
      applicantName: a.applicantName,
      email: a.email,
      phone: a.phone,
      partyName: a.partyName,
      position: a.position,
      state: a.state,
      constituency: a.constituency,
      electionCycle: a.electionCycle,
      website: a.website,
      introduction: a.introduction,
      additionalInformation: a.additionalInformation,
      supportingDocuments: a.supportingDocuments || [],
      status: a.status,
      adminNotes: a.adminNotes || "",
      createdAt: a.createdAt.toISOString(),
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Candidate Enrolment Requests
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review submitted candidate enrolment applications, inspect supporting
          documents, and dispatch onboarding invitations.
        </p>
      </div>

      <AdminApplicationsClient initialApplications={initialApplications} />
    </div>
  );
}
