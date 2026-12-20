"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";

interface UploadedAsset {
  url: string;
  publicId: string;
  resourceType: string;
  originalFilename: string;
}

interface CloudinaryUploadButtonProps {
  folder:
    | "campaignner/candidates"
    | "campaignner/parties"
    | "campaignner/content"
    | "campaignner/applications";
  resourceType?: "image" | "video" | "raw" | "auto";
  accept?: string;
  maxSizeMb?: number;
  label?: string;
  onUploaded: (asset: UploadedAsset) => void;
}

export function CloudinaryUploadButton({
  folder,
  resourceType = "image",
  accept = "image/png,image/jpeg,image/webp",
  maxSizeMb = 5,
  label = "Upload File",
  onUploaded,
}: CloudinaryUploadButtonProps) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > maxSizeMb * 1024 * 1024) {
      toast.error(`File exceeds the ${maxSizeMb}MB size limit.`);
      return;
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/media/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder, resourceType }),
      });

      const signJson = (await signRes.json()) as {
        success: boolean;
        data?: {
          cloudName: string;
          apiKey: string;
          timestamp: number;
          signature: string;
          folder: string;
          resourceType: string;
        };
        error?: string;
      };

      if (!signRes.ok || !signJson.success || !signJson.data) {
        toast.error(signJson.error || "Upload service unavailable");
        return;
      }

      const { cloudName, apiKey, timestamp, signature } = signJson.data;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", folder);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
      const cloudRes = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      const cloudData = (await cloudRes.json()) as {
        secure_url?: string;
        public_id?: string;
        resource_type?: string;
        error?: { message?: string };
      };

      if (!cloudRes.ok || !cloudData.secure_url || !cloudData.public_id) {
        toast.error(cloudData.error?.message || "Cloudinary upload failed");
        return;
      }

      onUploaded({
        url: cloudData.secure_url,
        publicId: cloudData.public_id,
        resourceType: cloudData.resource_type || resourceType,
        originalFilename: file.name,
      });
      toast.success("File uploaded securely");
    } catch {
      toast.error("Failed to upload file");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
      <Upload className="h-3.5 w-3.5 text-[#0266FC]" />
      <span>{uploading ? "Uploading..." : label}</span>
      <input
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={uploading}
        className="sr-only"
      />
    </label>
  );
}
