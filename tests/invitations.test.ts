import { describe, expect, it } from "vitest";
import {
  generateOnboardingToken,
  hashOnboardingToken,
} from "@/lib/auth/invitations";

describe("Candidate Onboarding Invitations", () => {
  it("generates cryptographic tokens with deterministic HMAC hashes and 72h expiry", () => {
    const first = generateOnboardingToken();
    const second = generateOnboardingToken();

    expect(first.rawToken.length).toBeGreaterThanOrEqual(32);
    expect(first.rawToken).not.toBe(second.rawToken);
    expect(hashOnboardingToken(first.rawToken)).toBe(first.tokenHash);
    expect(first.expiresAt.getTime()).toBeGreaterThan(
      Date.now() + 71 * 60 * 60 * 1000
    );
  });
});
