import crypto from "crypto";

let ephemeralInvitationSecret: string | null = null;
function getInvitationSecret(): string {
  if (process.env.INVITATION_SECRET?.trim()) {
    return process.env.INVITATION_SECRET.trim();
  }
  if (!ephemeralInvitationSecret) {
    ephemeralInvitationSecret = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralInvitationSecret;
}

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

export function hashOnboardingToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getInvitationSecret())
    .update(rawToken)
    .digest("hex");
}
