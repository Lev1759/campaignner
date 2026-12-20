import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, CandidateApplication, Referral, Share, User } from "@/models";
import { recordAuditLog } from "@/services/auditService";
import { apiError } from "@/lib/utils/security";

function csvEscape(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET() {
  let adminUser;
  try {
    adminUser = await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) {
    return apiError("Database not configured", 503);
  }

  await connectToDatabase();

  const [candidates, totalCitizens, totalShares, totalReferralVisits, totalApplications] =
    await Promise.all([
      Candidate.find({ status: { $ne: "archived" } })
        .populate("partyId", "abbreviation")
        .sort({ fullName: 1 })
        .lean(),
      User.countDocuments({ deletedAt: null }),
      Share.countDocuments({}),
      Referral.countDocuments({}),
      CandidateApplication.countDocuments({}),
    ]);

  const rows: string[] = [
    "Report Section,Metric / Candidate Name,Party,Position,State,Constituency,Election Cycle,Status,Verification,Endorsement Count,Share Count",
    `Platform Aggregate,Total Citizens,,,,,,,,${totalCitizens},`,
    `Platform Aggregate,Total Candidate Applications,,,,,,,,${totalApplications},`,
    `Platform Aggregate,Total Recorded Shares,,,,,,,,${totalShares},`,
    `Platform Aggregate,Total Referral Visits,,,,,,,,${totalReferralVisits},`,
  ];

  for (const c of candidates) {
    const partyAbbr =
      c.partyId && typeof c.partyId === "object" && "abbreviation" in c.partyId
        ? String((c.partyId as { abbreviation: string }).abbreviation)
        : "";
    rows.push(
      [
        "Candidate Aggregate",
        csvEscape(c.fullName),
        csvEscape(partyAbbr),
        csvEscape(c.position),
        csvEscape(c.state),
        csvEscape(c.constituency),
        csvEscape(c.electionCycle),
        csvEscape(c.status),
        csvEscape(c.verification),
        csvEscape(c.endorsementCount),
        csvEscape(c.shareCount),
      ].join(",")
    );
  }

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "ADMIN_CSV_REPORT_EXPORTED",
    targetType: "Report",
    targetId: "aggregate-platform-report",
  });

  return new NextResponse(rows.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="campaignner-aggregate-report-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
