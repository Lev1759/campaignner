import { NextRequest } from "next/server";
import { getFeaturedCandidates } from "@/services/candidateService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawLimit = Number(searchParams.get("limit") || 24);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(50, Math.max(1, rawLimit))
    : 24;
  const q = searchParams.get("q")?.trim() || undefined;
  const randomParam = searchParams.get("random");
  const random = randomParam === "1" || randomParam === "true";

  const featured = await getFeaturedCandidates(limit, q, { random });

  return Response.json(
    {
      success: true,
      data: { candidates: featured, total: featured.length },
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
