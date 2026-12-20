import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  createSignedUploadParams,
  isCloudinaryConfigured,
  type MediaFolder,
} from "@/lib/cloudinary";
import {
  apiError,
  apiSuccess,
  checkRateLimit,
  getClientIp,
} from "@/lib/utils/security";

const ALLOWED_FOLDERS: Record<
  MediaFolder,
  { roles: Array<"public" | "citizen" | "candidate" | "admin">; resourceTypes: string[] }
> = {
  "campaignner/applications": {
    roles: ["public", "citizen", "candidate", "admin"],
    resourceTypes: ["image", "raw", "auto"],
  },
  "campaignner/candidates": {
    roles: ["candidate", "admin"],
    resourceTypes: ["image"],
  },
  "campaignner/content": {
    roles: ["candidate", "admin"],
    resourceTypes: ["image", "video", "raw", "auto"],
  },
  "campaignner/parties": {
    roles: ["admin"],
    resourceTypes: ["image"],
  },
};

export async function POST(req: NextRequest) {
  if (!isCloudinaryConfigured()) {
    return apiError(
      "Cloudinary media storage is not configured yet. Configure CLOUDINARY_* environment variables to enable file uploads.",
      503
    );
  }

  const rl = checkRateLimit(`media-sign:${getClientIp(req.headers)}`, 20, 60_000);
  if (!rl.allowed) {
    return apiError("Too many upload signature requests", 429);
  }

  const body = (await req.json().catch(() => null)) as {
    folder?: MediaFolder;
    resourceType?: "image" | "video" | "raw" | "auto";
  } | null;

  const folder = body?.folder;
  const resourceType = body?.resourceType || "image";

  if (!folder || !(folder in ALLOWED_FOLDERS)) {
    return apiError("Invalid upload folder", 400);
  }

  const rule = ALLOWED_FOLDERS[folder];
  if (!rule.resourceTypes.includes(resourceType)) {
    return apiError("Invalid resource type for folder", 400);
  }

  if (!rule.roles.includes("public")) {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Authentication required for media upload", 401);
    }
    if (!rule.roles.includes(user.role)) {
      return apiError("Insufficient permissions for this upload destination", 403);
    }
  }

  const signed = createSignedUploadParams({ folder, resourceType });
  if (!signed) {
    return apiError("Failed to generate upload signature", 500);
  }

  return apiSuccess(signed);
}
