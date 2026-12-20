import { Resend } from "resend";
import { logServerEvent } from "@/lib/utils/security";

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim());
}

export function getFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || "Campaignner <noreply@campaignner.com>";
}

// Simple short-lived deduplication set to avoid duplicate notifications on retries
const recentEmailKeys = new Map<string, number>();

export async function sendTransactionalEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  dedupeKey?: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (params.dedupeKey) {
    const prev = recentEmailKeys.get(params.dedupeKey);
    if (prev && Date.now() - prev < 60_000) {
      return { sent: false, skipped: true };
    }
    recentEmailKeys.set(params.dedupeKey, Date.now());
    if (recentEmailKeys.size > 500) {
      const oldest = recentEmailKeys.keys().next().value;
      if (oldest) recentEmailKeys.delete(oldest);
    }
  }

  if (!isResendConfigured()) {
    logServerEvent("warn", "email", "RESEND_API_KEY not configured — skipped email send", {
      subject: params.subject,
    });
    return { sent: false, skipped: true };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY!.trim());
    const result = await resend.emails.send({
      from: getFromEmail(),
      to: params.to,
      subject: params.subject,
      html: params.html,
    });

    if (result.error) {
      logServerEvent("error", "email", "Resend API returned error", {
        subject: params.subject,
        error: result.error.message,
      });
      return { sent: false, error: result.error.message };
    }

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    logServerEvent("error", "email", "Failed to send email via Resend", {
      subject: params.subject,
      error: message,
    });
    return { sent: false, error: message };
  }
}
