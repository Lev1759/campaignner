"use client";

import { useState } from "react";
import { FileText, Share2 } from "lucide-react";
import { ShareRecommendDialog } from "@/components/shared/ShareRecommendDialog";
import type { PublicCampaignContentDTO, PublicCandidateDTO } from "@/types";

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
        {contents.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white overflow-hidden"
          >
            <div>
              {item.mediaUrl && item.contentType === "video" ? (
                <video
                  src={item.mediaUrl}
                  poster={item.thumbnailUrl}
                  controls
                  preload="metadata"
                  className="aspect-video w-full bg-slate-900 object-cover"
                />
              ) : item.mediaUrl &&
                (item.contentType === "photo" ||
                  item.contentType === "poster") ? (
                <img
                  src={item.mediaUrl}
                  alt={item.altText || item.title}
                  referrerPolicy="no-referrer"
                  className="aspect-video w-full object-cover bg-slate-100"
                />
              ) : null}

              <div className="p-5 space-y-2">
                <p className="text-xs font-medium text-slate-500 capitalize">
                  {item.contentType}
                  {item.publishedAt && (
                    <>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>
                        {new Date(item.publishedAt).toLocaleDateString("en-NG", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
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
        ))}
      </div>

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
