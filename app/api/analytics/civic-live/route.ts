import {
  getCivicChartData,
  getPublicPlatformStats,
  getTopEndorsedCandidates,
} from "@/services/candidateService";

export const dynamic = "force-dynamic";

export async function GET() {
  const [stats, topCandidates, chartData] = await Promise.all([
    getPublicPlatformStats(),
    getTopEndorsedCandidates(6),
    getCivicChartData(),
  ]);

  return Response.json(
    {
      success: true,
      data: {
        stats,
        topCandidates,
        chartData,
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
