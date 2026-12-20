import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

  cloudinary.config({
    cloud_name: cloudName,
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    secure: true,
  });

  return cloudName;
}

export type MediaFolder =
  | "campaignner/candidates"
  | "campaignner/parties"
  | "campaignner/content"
  | "campaignner/applications";

export function createSignedUploadParams(params: {
  folder: MediaFolder;
  resourceType: "image" | "video" | "raw" | "auto";
}) {
  if (!isCloudinaryConfigured()) {
    return null;
  }

  const cloudName = configureCloudinary();
  const timestamp = Math.round(Date.now() / 1000);

  const signableParams: Record<string, string | number> = {
    timestamp,
    folder: params.folder,
  };

  const signature = cloudinary.utils.api_sign_request(
    signableParams,
    process.env.CLOUDINARY_API_SECRET!.trim()
  );

  return {
    cloudName: cloudName!,
    apiKey: process.env.CLOUDINARY_API_KEY!.trim(),
    timestamp,
    signature,
    folder: params.folder,
    resourceType: params.resourceType,
  };
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
): Promise<boolean> {
  if (!isCloudinaryConfigured() || !publicId) {
    return false;
  }

  configureCloudinary();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    return true;
  } catch {
    return false;
  }
}
