import { headers } from "next/headers";
import { Webhook } from "svix";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { provisionUserFromClerk } from "@/lib/auth/session";
import { User } from "@/models";
import { apiError, apiSuccess, logServerEvent } from "@/lib/utils/security";
import type { AuthProvider } from "@/types";

interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
    username?: string | null;
    image_url?: string | null;
    email_addresses?: Array<{ id: string; email_address: string }>;
    primary_email_address_id?: string | null;
    external_accounts?: Array<{ provider?: string }>;
  };
}

function detectProvider(data: ClerkWebhookEvent["data"]): AuthProvider {
  const p = data.external_accounts?.[0]?.provider?.toLowerCase() || "";
  if (p.includes("facebook")) return "facebook";
  if (p.includes("twitter") || p === "oauth_x" || p.includes("x")) return "x";
  return "google";
}

export async function POST(req: Request) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return apiError("CLERK_WEBHOOK_SECRET is not configured", 503);
  }
  if (!isMongoConfigured()) {
    return apiError("MONGODB_URI is not configured", 503);
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return apiError("Missing svix verification headers", 400);
  }

  const payload = await req.text();
  const wh = new Webhook(webhookSecret);

  let evt: ClerkWebhookEvent;
  try {
    evt = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as unknown as ClerkWebhookEvent;
  } catch (err) {
    logServerEvent("warn", "webhook", "Invalid Clerk webhook signature", {
      error: err instanceof Error ? err.message : String(err),
    });
    return apiError("Invalid webhook signature", 400);
  }

  await connectToDatabase();

  if (evt.type === "user.created" || evt.type === "user.updated") {
    const primaryEmailObj = evt.data.email_addresses?.find(
      (e) => e.id === evt.data.primary_email_address_id
    );
    const email =
      primaryEmailObj?.email_address || evt.data.email_addresses?.[0]?.email_address;

    if (!email) {
      return apiSuccess({ ignored: true, reason: "No email address" });
    }

    const name =
      [evt.data.first_name, evt.data.last_name].filter(Boolean).join(" ").trim() ||
      evt.data.username ||
      email.split("@")[0];

    if (evt.type === "user.created") {
      await provisionUserFromClerk({
        clerkUserId: evt.data.id,
        name,
        email,
        avatar: evt.data.image_url || undefined,
        provider: detectProvider(evt.data),
      });
    } else {
      await User.findOneAndUpdate(
        { clerkUserId: evt.data.id },
        {
          $set: {
            name,
            email: email.toLowerCase(),
            ...(evt.data.image_url ? { avatar: evt.data.image_url } : {}),
          },
        }
      );
    }
  } else if (evt.type === "user.deleted") {
    await User.findOneAndUpdate(
      { clerkUserId: evt.data.id },
      {
        $set: {
          status: "suspended",
          deletedAt: new Date(),
          name: "Deleted User",
          email: `deleted-${evt.data.id}@anonymized.campaignner.local`,
          avatar: undefined,
        },
      }
    );
  }

  return apiSuccess({ received: true });
}
