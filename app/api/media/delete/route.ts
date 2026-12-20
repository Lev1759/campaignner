import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { apiError, apiSuccess } from "@/lib/utils/security";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "candidate" && user.role !== "admin")) {
    return apiError("Authorized candidate or admin access required", 403);
  }

  const body = (await req.json().catch(() => null)) as {
    publicId?: string;
    resourceType?: "image" | "video" | "raw";
  } | null;

  if (!body?.publicId || !body.publicId.startsWith("campaignner/")) {
    return apiError("Valid Campaignner asset publicId required", 400);
  }

  if (user.role === "candidate" && body.publicId.startsWith("campaignner/parties")) {
    return apiError("Forbidden asset namespace", 403);
  }

  const ok = await deleteCloudinaryAsset(
    body.publicId,
    body.resourceType || "image"
  );
  return apiSuccess({ deleted: ok });
}
