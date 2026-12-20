"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import {
  Check,
  Copy,
  Download,
  QrCode,
  RotateCcw,
  Share2,
  X,
} from "lucide-react";
import {
  buildCandidateShareText,
  buildPersonalizedRecommendText,
  buildPublicEndorsementSentence,
} from "@/lib/utils/shareMessages";
import type { PublicCandidateDTO, ShareDestination } from "@/types";

export type ShareDialogMode = "share" | "recommend" | "endorsement";

interface ShareRecommendDialogProps {
  open: boolean;
  onClose: () => void;
  mode: ShareDialogMode;
  candidate: PublicCandidateDTO;
  referralCode?: string | null;
  sharerName?: string | null;
  hasActiveEndorsement?: boolean;
  contentId?: string | null;
  contentTitle?: string | null;
}

export function ShareRecommendDialog(props: ShareRecommendDialogProps) {
  if (!props.open) return null;
  const resetKey = `${props.mode}:${props.candidate.id}:${props.contentId ?? ""}:${props.contentTitle ?? ""}:${props.sharerName ?? ""}`;
  return <ShareRecommendDialogBody key={resetKey} {...props} />;
}

function ShareRecommendDialogBody({
  open,
  onClose,
  mode,
  candidate,
  referralCode,
  sharerName,
  hasActiveEndorsement = false,
  contentId,
  contentTitle,
}: ShareRecommendDialogProps) {
  const [activeMode, setActiveMode] = useState<ShareDialogMode>(mode);
  const [copied, setCopied] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [showQr, setShowQr] = useState(false);
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string>("");

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "https://campaignner.com";

  const baseProfileUrl = `${origin}/candidates/${candidate.slug}`;
  const shareUrl = referralCode
    ? `${baseProfileUrl}?ref=${encodeURIComponent(referralCode)}`
    : baseProfileUrl;

  function getDefaultMessage(targetMode: ShareDialogMode): string {
    if (targetMode === "endorsement") {
      return buildPublicEndorsementSentence(candidate);
    }
    if (targetMode === "recommend") {
      return buildPersonalizedRecommendText(candidate, {
        sharerName,
        contentTitle,
      });
    }
    return buildCandidateShareText(candidate, contentTitle);
  }

  const defaultMessage = getDefaultMessage(activeMode);
  const [customMessage, setCustomMessage] = useState<string>(() =>
    getDefaultMessage(mode)
  );

  const shareText = customMessage.trim() || defaultMessage;

  function switchMessageMode(nextMode: ShareDialogMode) {
    setActiveMode(nextMode);
    setCustomMessage(getDefaultMessage(nextMode));
    setCopiedMessage(false);
  }

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#0266FC", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [open, shareUrl]);

  async function recordShareInitiation(destination: ShareDestination) {
    try {
      const endpoint = contentId
        ? `/api/campaign-content/${contentId}/share`
        : `/api/candidates/${candidate.id}/share`;
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          referralCode: referralCode || undefined,
        }),
      });
    } catch {
      // Non-blocking analytics recording
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      await recordShareInitiation("copy_link");
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy link");
    }
  }

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopiedMessage(true);
      await recordShareInitiation("copy_link");
      toast.success("Message and link copied");
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      toast.error("Unable to copy message");
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${candidate.fullName} — Campaignner`,
          text: shareText,
          url: shareUrl,
        });
        await recordShareInitiation("native");
        toast.success("Share initiated");
      } catch {
        // User dismissed share sheet
      }
    } else {
      await handleCopy();
    }
  }

  async function handleChannelShare(
    destination: "whatsapp" | "facebook" | "x" | "telegram"
  ) {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);

    const targets: Record<typeof destination, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
      x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    };

    await recordShareInitiation(destination);
    window.open(targets[destination], "_blank", "noopener,noreferrer");
  }

  function generateEndorsementCard() {
    if (!hasActiveEndorsement) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clean navy-to-white civic graphic
    ctx.fillStyle = "#0266FC";
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#0266FC";
    ctx.fillRect(0, 0, 1200, 16);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(48, 56, 1104, 518);

    // Brand header
    ctx.fillStyle = "#0266FC";
    ctx.font = "bold 24px Inter, sans-serif";
    ctx.fillText("CAMPAIGNNER", 96, 120);

    ctx.fillStyle = "#64748B";
    ctx.font = "500 20px Inter, sans-serif";
    ctx.fillText("Verified Public Endorsement Card", 96, 154);

    // Candidate details
    ctx.fillStyle = "#0266FC";
    ctx.font = "bold 48px Inter, sans-serif";
    ctx.fillText(candidate.fullName.slice(0, 32), 96, 250);

    ctx.fillStyle = "#0266FC";
    ctx.font = "600 28px Inter, sans-serif";
    ctx.fillText(
      `${candidate.position} · ${candidate.party?.abbreviation || "Independent"}`,
      96,
      305
    );

    ctx.fillStyle = "#475569";
    ctx.font = "500 24px Inter, sans-serif";
    ctx.fillText(`${candidate.state} · ${candidate.constituency}`, 96, 350);

    if (candidate.verification === "verified") {
      ctx.fillStyle = "#0266FC";
      ctx.font = "600 20px Inter, sans-serif";
      ctx.fillText("✓ Administratively Verified Profile", 96, 405);
    }

    ctx.fillStyle = "#0266FC";
    ctx.font = "600 22px Inter, sans-serif";
    ctx.fillText(
      `${candidate.endorsementCount.toLocaleString()} Public Endorsements Recorded`,
      96,
      465
    );

    ctx.fillStyle = "#64748B";
    ctx.font = "400 18px monospace";
    ctx.fillText(baseProfileUrl, 96, 520);

    const url = canvas.toDataURL("image/png");
    setCardPreviewUrl(url);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="share-dialog-title"
              className="text-lg font-semibold text-[#0266FC]"
            >
              {activeMode === "endorsement"
                ? `You endorsed ${candidate.fullName}`
                : activeMode === "recommend"
                ? `Recommend ${candidate.fullName}`
                : `Share ${contentTitle || candidate.fullName}`}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {activeMode === "endorsement"
                ? "Your public endorsement is recorded. Optionally share this sentence publicly to inspire others to join the campaign."
                : activeMode === "recommend"
                ? "Send a personalized message with your referral link to spur friends to explore and join the campaign. Recipients decide independently."
                : "Share this verified candidate profile across your communication channels."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {hasActiveEndorsement && !contentTitle && (
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <button
                type="button"
                onClick={() => switchMessageMode("endorsement")}
                className={`rounded-3xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeMode === "endorsement"
                    ? "bg-[#0266FC] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                Endorsement Post
              </button>
              <button
                type="button"
                onClick={() => switchMessageMode("recommend")}
                className={`rounded-3xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeMode === "recommend"
                    ? "bg-[#0266FC] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                Recommend Invite
              </button>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="share-message-draft"
                className="block text-xs font-medium text-slate-600"
              >
                {activeMode === "endorsement"
                  ? "Optional public endorsement sentence"
                  : activeMode === "recommend"
                  ? "Personalized recommendation message"
                  : "Share message"}
              </label>
              <div className="flex items-center gap-3">
                {customMessage !== defaultMessage && (
                  <button
                    type="button"
                    onClick={() => setCustomMessage(defaultMessage)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0266FC] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0266FC] hover:underline cursor-pointer"
                >
                  {copiedMessage ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedMessage ? "Copied" : "Copy message"}
                </button>
              </div>
            </div>
            <textarea
              id="share-message-draft"
              rows={3}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#0266FC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0266FC]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {referralCode ? "Your recommendation link" : "Candidate profile link"}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-800"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-3xl bg-[#0266FC] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0152CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center justify-center gap-2 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-[#0266FC]" />
              Device Share
            </button>
            <button
              type="button"
              onClick={() => handleChannelShare("whatsapp")}
              className="flex items-center justify-center gap-2 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 cursor-pointer"
            >
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => handleChannelShare("x")}
              className="flex items-center justify-center gap-2 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 cursor-pointer"
            >
              X (Twitter)
            </button>
            <button
              type="button"
              onClick={() => handleChannelShare("facebook")}
              className="flex items-center justify-center gap-2 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 cursor-pointer"
            >
              Facebook
            </button>
            <button
              type="button"
              onClick={() => handleChannelShare("telegram")}
              className="flex items-center justify-center gap-2 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 cursor-pointer"
            >
              Telegram
            </button>
            <button
              type="button"
              onClick={() => setShowQr((prev) => !prev)}
              className="flex items-center justify-center gap-2 rounded-3xl border border-[#0266FC]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0266FC] hover:bg-[#0266FC]/5 cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5 text-[#0266FC]" />
              QR Code
            </button>
          </div>

          {showQr && qrDataUrl && (
            <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-4">
              <img
                src={qrDataUrl}
                alt={`QR code for ${candidate.fullName}`}
                className="h-44 w-44 rounded border border-slate-200 bg-white p-2"
              />
              <a
                href={qrDataUrl}
                download={`${candidate.slug}-qr.png`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#0266FC] hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                Download QR Code PNG
              </a>
            </div>
          )}

          {hasActiveEndorsement && (
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#0266FC]">
                    Shareable Endorsement Card
                  </p>
                  <p className="text-xs text-slate-500">
                    Generate an official graphic reflecting your recorded endorsement.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={generateEndorsementCard}
                  className="rounded-3xl bg-[#0266FC] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0152CC] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Generate Card
                </button>
              </div>
              {cardPreviewUrl && (
                <div className="space-y-2">
                  <img
                    src={cardPreviewUrl}
                    alt="Endorsement card preview"
                    className="w-full rounded-lg border border-slate-200"
                  />
                  <a
                    href={cardPreviewUrl}
                    download={`${candidate.slug}-endorsement-card.png`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0266FC] hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Endorsement Card PNG
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500 leading-relaxed">
              Campaignner records share initiation when you select a channel.
              Sharing is optional and does not verify delivery or reading.
            </p>
            {activeMode === "endorsement" && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-3xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Skip for now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
