import { NextRequest } from "next/server";
import {
  getCivicChartData,
  getPublicPlatformStats,
  getTopEndorsedCandidates,
} from "@/services/candidateService";
import { subscribeCandidateUpdate } from "@/lib/events/candidateBus";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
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

      const pushSnapshot = async () => {
        if (closed) return;
        try {
          const [stats, topCandidates, chartData] = await Promise.all([
            getPublicPlatformStats(),
            getTopEndorsedCandidates(6),
            getCivicChartData(),
          ]);
          sendEvent("civic", {
            stats,
            topCandidates,
            chartData,
            updatedAt: new Date().toISOString(),
          });
        } catch {
          // Retry on next event or sync tick
        }
      };

      const scheduleRefresh = () => {
        if (refreshTimer || closed) return;
        refreshTimer = setTimeout(() => {
          refreshTimer = null;
          void pushSnapshot();
        }, 200);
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

      await pushSnapshot();

      unsubscribe = subscribeCandidateUpdate(() => {
        scheduleRefresh();
      });

      syncInterval = setInterval(() => {
        void pushSnapshot();
      }, 20_000);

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
