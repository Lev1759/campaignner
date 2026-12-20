import { describe, expect, it } from "vitest";
import {
  generateCandidateReferralCode,
  getOrCreateSessionId,
  isBotUserAgent,
  signReferralPayload,
  verifyReferralPayload,
} from "@/lib/referral";

describe("Referral Signing & Attribution Helpers", () => {
  it("generates uppercase alphanumeric referral codes starting with 4 letters", () => {
    const code = generateCandidateReferralCode("Chidi Okafor");
    expect(code).toMatch(/^[A-Z]{4}[A-Z0-9]{4}$/);
  });

  it("signs and verifies valid referral payloads and rejects tampered tokens", () => {
    const payload = {
      referralCode: "CHID78AB",
      candidateId: "65f1a2b3c4d5e6f7a8b9c0d1",
      sessionId: getOrCreateSessionId(),
      firstTouchAt: Date.now(),
      expiresAt: Date.now() + 60_000,
    };

    const signed = signReferralPayload(payload);
    const verified = verifyReferralPayload(signed);

    expect(verified).not.toBeNull();
    expect(verified?.referralCode).toBe("CHID78AB");

    const [encoded, sig] = signed.split(".");
    const tampered = `${encoded}.${sig.slice(0, -2)}AA`;
    expect(verifyReferralPayload(tampered)).toBeNull();
  });

  it("rejects expired referral payloads", () => {
    const expired = signReferralPayload({
      referralCode: "TEST1234",
      sessionId: getOrCreateSessionId(),
      firstTouchAt: Date.now() - 10_000,
      expiresAt: Date.now() - 1_000,
    });

    expect(verifyReferralPayload(expired)).toBeNull();
  });

  it("detects crawler and social preview bot user agents", () => {
    expect(isBotUserAgent("facebookexternalhit/1.1")).toBe(true);
    expect(isBotUserAgent("WhatsApp/2.23.20 A")).toBe(true);
    expect(isBotUserAgent("Googlebot/2.1")).toBe(true);
    expect(isBotUserAgent("")).toBe(true);
    expect(
      isBotUserAgent(
        "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36"
      )
    ).toBe(false);
  });
});
