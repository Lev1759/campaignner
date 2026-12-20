import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { referralTrackSchema } from "@/lib/validation/schemas";
import {
  ANON_SESSION_COOKIE_NAME,
  getOrCreateSessionId,
  isBotUserAgent,
  REFERRAL_COOKIE_NAME,
  signReferralPayload,
  verifyReferralPayload,
} from "@/lib/referral";
import { recordReferralVisit } from "@/services/referralService";
import {
  apiError,
  checkRateLimit,
  getClientIp,
  sanitizeMongoInput,
} from "@/lib/utils/security";

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent");
  if (isBotUserAgent(ua)) {
    return NextResponse.json({ success: true, data: { tracked: false, reason: "bot" } });
  }

  const rl = checkRateLimit(`ref-track:${getClientIp(req.headers)}`, 30, 60_000);
  if (!rl.allowed) {
    return apiError("Too many referral tracking requests", 429);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = referralTrackSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError("Invalid referral code", 400);
  }

  const cookieStore = await cookies();
  const existingSignedRef = verifyReferralPayload(
    cookieStore.get(REFERRAL_COOKIE_NAME)?.value
  );
  const sessionId = getOrCreateSessionId(
    cookieStore.get(ANON_SESSION_COOKIE_NAME)?.value
  );

  const tracked = await recordReferralVisit({
    referralCode: parsed.data.referralCode,
    anonymousSessionId: sessionId,
    candidateId: parsed.data.candidateId || null,
    destination: parsed.data.destination,
  });

  if (!tracked) {
    return NextResponse.json({
      success: true,
      data: { tracked: false, reason: "invalid_or_unavailable" },
    });
  }

  const res = NextResponse.json({
    success: true,
    data: { tracked: true, firstTouchPreserved: Boolean(existingSignedRef) },
  });

  const isProd = process.env.NODE_ENV === "production";

  res.cookies.set(ANON_SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });

  // First-touch attribution: only set referral cookie if none is currently active
  if (!existingSignedRef) {
    const signed = signReferralPayload({
      referralCode: tracked.referralCode,
      candidateId: tracked.candidateId,
      sessionId,
      firstTouchAt: Date.now(),
      expiresAt: tracked.expiresAt,
    });

    res.cookies.set(REFERRAL_COOKIE_NAME, signed, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: Math.max(60, Math.floor((tracked.expiresAt - Date.now()) / 1000)),
    });
  }

  return res;
}
