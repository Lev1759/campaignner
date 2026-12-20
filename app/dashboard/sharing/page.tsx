import Link from "next/link";
import mongoose from "mongoose";
import { ArrowUpRight, Info } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Share } from "@/models";

export const dynamic = "force-dynamic";

interface PopulatedShareCandidate {
  _id?: unknown;
  fullName?: string;
  slug?: string;
  position?: string;
  state?: string;
}

interface PopulatedShareContent {
  _id?: unknown;
  title?: string;
  contentType?: string;
}

export default async function CitizenSharingPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  let shares: Array<{
    id: string;
    destination: string;
    shareType: string;
    createdAt: string;
    candidateName: string;
    candidateSlug: string | null;
    contentTitle: string | null;
  }> = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const uId = new mongoose.Types.ObjectId(user.id);
    const docs = await Share.find({ userId: uId })
      .populate("candidateId", "fullName slug position state")
      .populate("contentId", "title contentType")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    shares = docs.map((s) => {
      const cand = s.candidateId as unknown as PopulatedShareCandidate | null;
      const content = s.contentId as unknown as PopulatedShareContent | null;
      return {
        id: String(s._id),
        destination: s.destination,
        shareType: s.shareType,
        createdAt: s.createdAt.toISOString(),
        candidateName: cand?.fullName || "Candidate Profile",
        candidateSlug: cand?.slug || null,
        contentTitle: content?.title || null,
      };
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Sharing Activity
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review candidate profiles and campaign materials you have shared across
          external platforms.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#E3F2FD]/50 p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0266FC]" />
        <p className="text-xs leading-relaxed text-slate-700">
          Campaignner records share initiation when you select a sharing channel
          or copy a link. Recording a share does not verify message delivery,
          opens, or reads on third-party platforms.
        </p>
      </div>

      {shares.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-[#0266FC]">
            No shares recorded yet
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Browse the verified candidate directory and share a candidate
            profile or campaign material with your community.
          </p>
          <div className="pt-2">
            <Link
              href="/candidates"
              className="inline-flex items-center rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0152CC]"
            >
              Browse Candidates
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Candidate / Material</th>
                <th className="px-4 py-3">Share Type</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Date Recorded</th>
                <th className="px-4 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shares.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0266FC]">
                      {item.candidateName}
                    </p>
                    {item.contentTitle && (
                      <p className="text-xs text-slate-500">
                        {item.contentTitle}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600 capitalize">
                    {item.shareType.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3 text-slate-700 capitalize">
                    {item.destination.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                    {new Date(item.createdAt).toLocaleDateString("en-NG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {item.candidateSlug ? (
                      <Link
                        href={`/candidates/${item.candidateSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0266FC] hover:underline"
                      >
                        View
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
