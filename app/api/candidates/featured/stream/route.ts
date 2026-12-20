import { NextRequest } from "next/server";
import { getFeaturedCandidates } from "@/services/candidateService";
import { subscribeCandidateUpdate } from "@/lib/events/candidateBus";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawLimit = Number(searchParams.get("limit") || 24);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(50, Math.max(1, rawLimit))
    : 24;
  const q = searchParams.get("q")?.trim() || undefined;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      let refreshTimer: ReturnType<typeof setTimeout> | null = null;
      let syncInterval: ReturnType<typeof setInterval> | null = null;
      let heartbeatInterval: ReturnType<typeof setInterval> | null = null;
      let unsubscribe: (() => void) | null = null;

      const sendEvent = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          cleanup();
        }
      };

      const pushFeatured = async () => {
        if (closed) return;
        try {
          const candidates = await getFeaturedCandidates(limit, q);
          sendEvent("featured", {
            candidates,
            total: candidates.length,
            updatedAt: new Date().toISOString(),
          });
        } catch {
          // Next cycle/event retries automatically
        }
      };

      const scheduleRefresh = () => {
        if (refreshTimer || closed) return;
        refreshTimer = setTimeout(() => {
          refreshTimer = null;
          void pushFeatured();
        }, 180);
      };

      const cleanup = () => {
        if (closed) return;
        closed = true;
        if (refreshTimer) clearTimeout(refreshTimer);
        if (syncInterval) clearInterval(syncInterval);
        if (heartbeatInterval) clearInterval(heartbeatInterval);
        if (unsubscribe) unsubscribe();
        try {
          controller.close();
        } catch {
          // Already closed
        }
      };

      req.signal.addEventListener("abort", cleanup);

      await pushFeatured();

      unsubscribe = subscribeCandidateUpdate(() => {
        scheduleRefresh();
      });

      syncInterval = setInterval(() => {
        void pushFeatured();
      }, 30_000);

      heartbeatInterval = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(": keep-alive\n\n"));
        } catch {
          cleanup();
        }
      }, 20_000);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
