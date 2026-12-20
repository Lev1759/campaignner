import crypto from "crypto";
import { cookies } from "next/headers";

export const REFERRAL_COOKIE_NAME = "camp_ref";
export const ANON_SESSION_COOKIE_NAME = "camp_sid";

export interface ReferralCookiePayload {
  referralCode: string;
  candidateId?: string | null;
  sessionId: string;
  firstTouchAt: number;
  expiresAt: number;
}

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|mediapartners|headless|phantom|selenium|puppeteer|playwright|curl|wget|python-requests|httpclient|facebookexternalhit|whatsapp|twitterbot|telegrambot|linkedinbot|discordbot|slackbot/i;

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return BOT_UA_PATTERN.test(userAgent);
}

let ephemeralFallbackSecret: string | null = null;
function getReferralSecret(): string {
  if (process.env.REFERRAL_COOKIE_SECRET?.trim()) {
    return process.env.REFERRAL_COOKIE_SECRET.trim();
  }
  if (!ephemeralFallbackSecret) {
    ephemeralFallbackSecret = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralFallbackSecret;
}

export function generateCandidateReferralCode(name: string): string {
  const cleanPrefix =
    name
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 4)
      .padEnd(4, "C") || "CAMP";
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const bytes = crypto.randomBytes(4);
  for (let i = 0; i < 4; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `${cleanPrefix}${suffix}`;
}

export function signReferralPayload(payload: ReferralCookiePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getReferralSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyReferralPayload(token: string | undefined): ReferralCookiePayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getReferralSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as ReferralCookiePayload;
    if (!parsed.referralCode || !parsed.expiresAt || Date.now() > parsed.expiresAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getActiveReferralCookie(): Promise<ReferralCookiePayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(REFERRAL_COOKIE_NAME)?.value;
  return verifyReferralPayload(raw);
}

export function getOrCreateSessionId(existing?: string): string {
  if (existing && /^[a-f0-9-]{16,64}$/i.test(existing)) {
    return existing;
  }
  return crypto.randomUUID();
}
