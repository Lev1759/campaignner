"use client";

import { useEffect, useState } from "react";
import { FileText, Maximize2, Share2, X } from "lucide-react";
import { ShareRecommendDialog } from "@/components/shared/ShareRecommendDialog";
import type { PublicCampaignContentDTO, PublicCandidateDTO } from "@/types";

function isImageUpdate(item: PublicCampaignContentDTO): boolean {
  return Boolean(
    item.mediaUrl &&
      (item.contentType === "photo" || item.contentType === "poster") &&
      !/\.pdf(\?|$)/i.test(item.mediaUrl)
  );
}

export function CandidateContentGallery({
  candidate,
  contents,
  referralCode,
}: {
  candidate: PublicCandidateDTO;
  contents: PublicCampaignContentDTO[];
  referralCode?: string | null;
}) {
  const [sharingItem, setSharingItem] =
    useState<PublicCampaignContentDTO | null>(null);
  const [previewItem, setPreviewItem] =
    useState<PublicCampaignContentDTO | null>(null);

  useEffect(() => {
    if (!previewItem) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPreviewItem(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewItem]);

  if (contents.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        No published campaign updates or media items have been added yet.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {contents.map((item) => {
          const hasImagePreview = isImageUpdate(item);

          return (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white overflow-hidden"
            >
              <div>
                <div className="p-5 space-y-2">
                  <p className="text-xs font-medium text-slate-500 capitalize">
                    {item.contentType}
                    {item.publishedAt && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span>
                          {new Date(item.publishedAt).toLocaleDateString(
                            "en-NG",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </>
                    )}
                  </p>
                  <h3 className="text-base font-semibold text-[#0266FC]">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {item.caption}
                    </p>
                  )}

                  {item.mediaUrl && item.contentType === "manifesto" && (
                    <a
                      href={item.mediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-[#0266FC] hover:underline"
                    >
                      <FileText className="h-4 w-4" />
                      Open Manifesto Document
                    </a>
                  )}
                </div>

                {hasImagePreview && item.mediaUrl ? (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    aria-label={`Preview image: ${item.title}`}
                    className="group relative block w-full overflow-hidden border-t border-slate-100 bg-slate-100 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0266FC]"
                  >
                    <img
                      src={item.mediaUrl}
                      alt={item.altText || item.title}
                      referrerPolicy="no-referrer"
                      className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-white opacity-90 transition-opacity group-hover:opacity-100"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      Preview
                    </span>
                  </button>
                ) : item.mediaUrl && item.contentType === "video" ? (
                  <div className="border-t border-slate-100 bg-slate-900">
                    <video
                      src={item.mediaUrl}
                      poster={item.thumbnailUrl}
                      controls
                      preload="metadata"
                      className="aspect-video w-full bg-slate-900 object-cover"
                    />
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-end border-t border-slate-100 px-5 py-3">
                <button
                  type="button"
                  onClick={() => setSharingItem(item)}
                  className="inline-flex items-center gap-1.5 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2 text-xs font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 transition-colors cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#0266FC]" />
                  Share Update
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {previewItem && isImageUpdate(previewItem) && previewItem.mediaUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-image-preview-title"
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-[#0266FC]">
                  {previewItem.contentType}
                </p>
                <h3
                  id="candidate-image-preview-title"
                  className="text-lg font-bold text-[#0266FC]"
                >
                  {previewItem.title}
                </h3>
                {previewItem.caption && (
                  <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                    {previewItem.caption}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close image preview"
                className="shrink-0 inline-flex items-center justify-center rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img
                src={previewItem.mediaUrl}
                alt={previewItem.altText || previewItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {sharingItem && (
        <ShareRecommendDialog
          open={true}
          onClose={() => setSharingItem(null)}
          mode="share"
          candidate={candidate}
          referralCode={referralCode}
          contentId={sharingItem.id}
          contentTitle={sharingItem.title}
        />
      )}
    </>
  );
}
