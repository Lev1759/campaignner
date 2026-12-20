import { NextRequest } from "next/server";
import { contactMessageSchema } from "@/lib/validation/schemas";
import { getPlatformSettings } from "@/services/settingsService";
import { sendTransactionalEmail } from "@/lib/email/resend";
import {
  apiError,
  apiSuccess,
  checkRateLimit,
  getClientIp,
  sanitizeMongoInput,
} from "@/lib/utils/security";

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`contact:${getClientIp(req.headers)}`, 5, 300_000);
  if (!rl.allowed) {
    return apiError("Too many contact messages sent. Please wait before trying again.", 429);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = contactMessageSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError(
      "Please check your contact form inputs.",
      400,
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  const settings = await getPlatformSettings();
  const { name, email, subject, message } = parsed.data;

  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  await sendTransactionalEmail({
    to: settings.officialContactEmail,
    subject: `[Campaignner Contact] ${subject}`,
    html: `<p><strong>From:</strong> ${esc(name)} (${esc(email)})</p><p><strong>Subject:</strong> ${esc(subject)}</p><p>${esc(message).replace(/\n/g, "<br/>")}</p>`,
    dedupeKey: `contact:${email}:${subject}`,
  });

  return apiSuccess({ sent: true });
}
