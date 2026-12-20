import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { subscribeTrafficPulse } from "@/lib/analytics/trafficBus";
import {
  getAdminOverviewSnapshot,
  getTrafficAnalytics,
} from "@/services/trafficService";
import { apiError } from "@/lib/utils/security";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "24h";
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const scope = searchParams.get("scope") || "traffic";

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
          if (scope === "overview") {
            const snapshot = await getAdminOverviewSnapshot();
            sendEvent("snapshot", snapshot);
          } else {
            const snapshot = await getTrafficAnalytics(range, start, end);
            sendEvent("snapshot", snapshot);
          }
        } catch {
          // Ignore transient read errors; next cycle retries
        }
      };

      const scheduleSnapshotRefresh = () => {
        if (refreshTimer || closed) return;
        refreshTimer = setTimeout(() => {
          refreshTimer = null;
          void pushSnapshot();
        }, 900);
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

      unsubscribe = subscribeTrafficPulse((pulse) => {
        sendEvent("pulse", pulse);
        scheduleSnapshotRefresh();
      });

      syncInterval = setInterval(() => {
        void pushSnapshot();
      }, 15_000);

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
