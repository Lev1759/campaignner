"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, Plus, Trash2 } from "lucide-react";
import { CloudinaryUploadButton } from "@/components/shared/CloudinaryUploadButton";
import type { ContentStatus, ContentType } from "@/types";

export interface CandidateContentItem {
  id: string;
  title: string;
  caption?: string;
  contentType: ContentType;
  mediaUrl?: string;
  altText?: string;
  status: ContentStatus;
  shareCount: number;
  publishedAt: string | null;
  createdAt: string;
}

interface CandidateContentManagerProps {
  initialItems: CandidateContentItem[];
  publishingSuspended: boolean;
}

const CONTENT_TYPES: Array<{ value: ContentType; label: string }> = [
  { value: "poster", label: "Campaign Poster" },
  { value: "photo", label: "Campaign Photo" },
  { value: "video", label: "Video Message" },
  { value: "statement", label: "Official Statement" },
  { value: "manifesto", label: "Manifesto Document" },
  { value: "announcement", label: "Campaign Announcement" },
];

export function CandidateContentManager({
  initialItems,
  publishingSuspended,
}: CandidateContentManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<CandidateContentItem[]>(initialItems);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [contentType, setContentType] = useState<ContentType>("poster");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaPublicId, setMediaPublicId] = useState("");
  const [altText, setAltText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [previewItem, setPreviewItem] = useState<CandidateContentItem | null>(
    null
  );

  async function handleCreate(publishNow: boolean) {
    if (!title.trim()) {
      toast.error("Please enter a title for the campaign material");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/campaign-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          caption: caption.trim(),
          contentType,
          mediaUrl,
          mediaPublicId,
          altText: altText.trim(),
          status: publishNow ? "published" : "draft",
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: CandidateContentItem;
        error?: string;
      };
      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || "Failed to save campaign material");
        return;
      }

      setItems((prev) => [
        {
          id: json.data!.id,
          title: json.data!.title,
          caption: json.data!.caption,
          contentType: json.data!.contentType,
          mediaUrl: json.data!.mediaUrl,
          altText: json.data!.altText,
          status: json.data!.status,
          shareCount: json.data!.shareCount ?? 0,
          publishedAt: json.data!.publishedAt ?? null,
          createdAt: json.data!.createdAt ?? new Date().toISOString(),
        },
        ...prev,
      ]);

      setTitle("");
      setCaption("");
      setMediaUrl("");
      setMediaPublicId("");
      setAltText("");
      toast.success(
        publishNow
          ? "Campaign material published"
          : "Campaign material saved as draft"
      );
      router.refresh();
    } catch {
      toast.error("Network error while saving material");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id: string, status: ContentStatus) {
    try {
      const res = await fetch(`/api/campaign-content/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to update status");
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      toast.success(`Material marked as ${status}`);
      router.refresh();
    } catch {
      toast.error("Unable to update status");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/campaign-content/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to delete item");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success("Campaign material deleted");
      router.refresh();
    } catch {
      toast.error("Unable to delete item");
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#0266FC]" />
          <h2 className="text-base font-semibold text-[#0266FC]">
            Add New Campaign Material
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="content-title"
              className="block text-xs font-medium text-slate-700"
            >
              Title
            </label>
            <input
              id="content-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="2027 Education & Youth Skills Roadmap"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="content-type"
              className="block text-xs font-medium text-slate-700"
            >
              Material Type
            </label>
            <select
              id="content-type"
              value={contentType}
              onChange={(e) => setContentType(e.target.value as ContentType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="content-caption"
            className="block text-xs font-medium text-slate-700"
          >
            Caption / Summary Text
          </label>
          <textarea
            id="content-caption"
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Describe this campaign poster, statement, or announcement..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-700">
              Media Asset (Optional for Statements)
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <CloudinaryUploadButton
                folder="campaignner/content"
                resourceType={contentType === "video" ? "video" : "auto"}
                accept={
                  contentType === "video"
                    ? "video/mp4,video/webm"
                    : "image/png,image/jpeg,image/webp,application/pdf"
                }
                maxSizeMb={contentType === "video" ? 25 : 10}
                label="Upload Media Asset"
                onUploaded={(asset) => {
                  setMediaUrl(asset.url);
                  setMediaPublicId(asset.publicId);
                }}
              />
              {mediaUrl && (
                <span className="text-xs text-emerald-700 font-medium">
                  Uploaded
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="content-alt"
              className="block text-xs font-medium text-slate-700"
            >
              Accessible Alt Text
            </label>
            <input
              id="content-alt"
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Concise image or poster description"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0266FC] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={submitting || publishingSuspended}
            onClick={() => handleCreate(true)}
            className="rounded-lg bg-[#0266FC] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0152CC] disabled:opacity-60 transition-colors"
          >
            Publish Material
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleCreate(false)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Save as Draft
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-[#0266FC]">
            Uploaded Materials ({items.length})
          </h2>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No campaign materials uploaded yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#0266FC]">
                      {item.title}
                    </span>
                    <span className="text-xs text-slate-500 capitalize">
                      · {item.contentType}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                        item.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : item.status === "archived"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  {item.caption && (
                    <p className="text-xs text-slate-600 line-clamp-2 max-w-xl">
                      {item.caption}
                    </p>
                  )}
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    {item.shareCount.toLocaleString()} shares
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  {item.status !== "published" && !publishingSuspended && (
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, "published")}
                      className="rounded-lg bg-[#0266FC] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0152CC]"
                    >
                      Publish
                    </button>
                  )}
                  {item.status === "published" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, "draft")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Unpublish
                    </button>
                  )}
                  {item.status !== "archived" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, "archived")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Archive
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase text-[#0266FC]">
                  {previewItem.contentType}
                </p>
                <h3 className="text-lg font-bold text-[#0266FC]">
                  {previewItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            {previewItem.mediaUrl && previewItem.contentType === "video" && (
              <video
                src={previewItem.mediaUrl}
                controls
                className="w-full rounded-lg border border-slate-200 max-h-72 bg-black"
              />
            )}
            {previewItem.mediaUrl &&
              previewItem.contentType !== "video" &&
              !previewItem.mediaUrl.toLowerCase().endsWith(".pdf") && (
                <img
                  src={previewItem.mediaUrl}
                  alt={previewItem.altText || previewItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full rounded-lg border border-slate-200 max-h-72 object-contain bg-slate-50"
                />
              )}
            {previewItem.caption && (
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {previewItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
