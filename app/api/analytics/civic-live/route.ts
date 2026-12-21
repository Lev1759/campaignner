import {
  getPublicPlatformStats,
  getTopEndorsedCandidates,
} from "@/services/candidateService";

export const dynamic = "force-dynamic";

export async function GET() {
  const [stats, topCandidates] = await Promise.all([
    getPublicPlatformStats(),
    getTopEndorsedCandidates(6),
  ]);

  return Response.json(
    {
      success: true,
      data: {
        stats,
        topCandidates,
        updatedAt: new Date().toISOString(),
      },
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
