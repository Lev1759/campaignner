import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { User } from "@/models";
import { userProfileUpdateSchema } from "@/lib/validation/schemas";
import { apiError, apiSuccess, sanitizeMongoInput } from "@/lib/utils/security";

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return apiError("Authentication required", 401);
  }
  if (!isMongoConfigured()) {
    return apiError("Database not configured", 503);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = userProfileUpdateSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError(
      "Validation failed",
      400,
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  await connectToDatabase();
  const updated = await User.findByIdAndUpdate(
    user.id,
    {
      $set: {
        name: parsed.data.name,
        ...(typeof parsed.data.allowAnonymousAnalytics === "boolean"
          ? {
              "privacyPreferences.allowAnonymousAnalytics":
                parsed.data.allowAnonymousAnalytics,
            }
          : {}),
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    return apiError("User not found", 404);
  }

  return apiSuccess({
    name: updated.name,
    privacyPreferences: updated.privacyPreferences,
  });
}
