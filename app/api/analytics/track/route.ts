import { NextRequest } from "next/server";
import { z } from "zod";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { TrafficEvent, type TrafficDeviceType } from "@/models";
import { emitTrafficPulse } from "@/lib/analytics/trafficBus";
import {
  apiError,
  apiSuccess,
  checkRateLimit,
  getClientIp,
} from "@/lib/utils/security";

const TrackPayloadSchema = z.object({
  path: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((val) => val.startsWith("/"), "Path must start with /"),
  sessionId: z
    .string()
    .trim()
    .min(6)
    .max(120)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid sessionId"),
  referrer: z.string().trim().max(500).optional(),
  screenWidth: z.number().int().min(100).max(10000).optional(),
});

function normalizePath(raw: string): string {
  const withoutQuery = raw.split("?")[0]?.split("#")[0] || "/";
  if (!withoutQuery.startsWith("/")) return "/";
  const trimmed =
    withoutQuery.length > 1 && withoutQuery.endsWith("/")
      ? withoutQuery.slice(0, -1)
      : withoutQuery;
  return trimmed.slice(0, 300);
}

function shouldSkipPath(path: string): boolean {
  return (
    path.startsWith("/admin") ||
    path.startsWith("/api") ||
    path.startsWith("/_next") ||
    path.startsWith("/sign-in") ||
    path.startsWith("/sign-up")
  );
}

function parseReferrerHost(
  rawReferrer: string | undefined,
  requestHost: string | null
): string {
  if (!rawReferrer) return "direct";
  try {
    const parsed = new URL(rawReferrer);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "direct";
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const ownHost = (requestHost || "")
      .split(":")[0]
      .toLowerCase()
      .replace(/^www\./, "");
    if (!host || (ownHost && host === ownHost)) {
      return "direct";
    }
    return host.slice(0, 160);
  } catch {
    return "direct";
  }
}

function detectDeviceType(
  userAgent: string,
  screenWidth?: number
): TrafficDeviceType {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android.*mobile|blackberry|windows phone/.test(ua)) {
    return "mobile";
  }
  if (typeof screenWidth === "number") {
    if (screenWidth < 640) return "mobile";
    if (screenWidth < 1024) return "tablet";
  }
  return "desktop";
}

function detectBrowser(
  userAgent: string
): "Chrome" | "Safari" | "Firefox" | "Edge" | "Opera" | "Other" {
  const ua = userAgent.toLowerCase();
  if (ua.includes("edg/")) return "Edge";
  if (ua.includes("opr/") || ua.includes("opera")) return "Opera";
  if (ua.includes("firefox/")) return "Firefox";
  if (ua.includes("chrome/") && !ua.includes("edg/")) return "Chrome";
  if (ua.includes("safari/") && !ua.includes("chrome/")) return "Safari";
  return "Other";
}

function extractCandidateSlug(path: string): string | null {
  const match = path.match(/^\/candidates\/([a-z0-9-]+)$/i);
  return match ? match[1].toLowerCase().slice(0, 180) : null;
}

function extractCountryCode(headers: Headers): string | null {
  const raw =
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    "";
  const clean = raw.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(clean) ? clean : null;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = checkRateLimit(`traffic:${ip}`, 120, 60_000);
  if (!rl.allowed) {
    return apiError("Too many tracking events", 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Invalid JSON payload", 400);
  }

  const parsed = TrackPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Invalid analytics payload", 400);
  }

  const path = normalizePath(parsed.data.path);
  if (shouldSkipPath(path)) {
    return apiSuccess({ tracked: false, reason: "excluded_path" });
  }

  const userAgent = req.headers.get("user-agent") || "";
  if (/bot|crawler|spider|headlesschrome|lighthouse/i.test(userAgent)) {
    return apiSuccess({ tracked: false, reason: "automated_agent" });
  }

  const referrerHost = parseReferrerHost(
    parsed.data.referrer,
    req.headers.get("x-forwarded-host") || req.headers.get("host")
  );
  const deviceType = detectDeviceType(userAgent, parsed.data.screenWidth);
  const browser = detectBrowser(userAgent);
  const candidateSlug = extractCandidateSlug(path);
  const country = extractCountryCode(req.headers);

  if (!isMongoConfigured()) {
    return apiSuccess({ tracked: false, reason: "database_unconfigured" });
  }

  const conn = await connectToDatabase();
  if (!conn) {
    return apiSuccess({ tracked: false, reason: "database_unavailable" });
  }

  const created = await TrafficEvent.create({
    path,
    sessionId: parsed.data.sessionId,
    candidateSlug,
    referrerHost,
    deviceType,
    browser,
    country,
  });

  emitTrafficPulse({
    id: String(created._id),
    path: created.path,
    referrerHost: created.referrerHost,
    deviceType: created.deviceType,
    browser: created.browser,
    country: created.country ?? null,
    createdAt: created.createdAt.toISOString(),
  });

  return apiSuccess({ tracked: true, id: String(created._id) }, 201);
}
