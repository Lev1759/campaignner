import crypto from "crypto";

/**
 * Generates a cryptographically strong, single-use onboarding token (256-bit)
 * and its deterministic SHA-256 digest for storage in MongoDB.
 */
export function generateOnboardingToken(): {
  rawToken: string;
  tokenHash: string;
  expiresAt: Date;
} {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashOnboardingToken(rawToken);
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours
  return { rawToken, tokenHash, expiresAt };
}

/**
 * Uses deterministic SHA-256 for high-entropy random tokens so invitation links
 * remain valid across server restarts, workers, and serverless deployments.
 * If INVITATION_SECRET is explicitly set, uses HMAC-SHA256 for keyed digests.
 */
export function hashOnboardingToken(rawToken: string): string {
  const secret = process.env.INVITATION_SECRET?.trim();
  if (secret) {
    return crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
  }
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}
