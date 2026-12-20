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
  ShieldCheck,
} from "lucide-react";
import { buildPlatformInviteText } from "@/lib/utils/shareMessages";

interface ReferralHistoryItem {
  id: string;
  destination: string;
  status: string;
  visitCount: number;
  firstVisitAt: string;
  convertedAt: string | null;
}

interface CitizenRecommendationsClientProps {
  referralCode: string;
  sharerName?: string | null;
  appUrl: string;
  summary: {
    totalUniqueVisits: number;
    totalPageViews: number;
    attributedRegistrations: number;
    conversionRate: number;
    history: ReferralHistoryItem[];
  };
}

export function CitizenRecommendationsClient({
  referralCode,
  sharerName,
  appUrl,
  summary,
}: CitizenRecommendationsClientProps) {
  const defaultInviteText = buildPlatformInviteText(sharerName);
  const [copied, setCopied] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [customMessage, setCustomMessage] = useState(defaultInviteText);
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");

  const origin =
    typeof window !== "undefined" ? window.location.origin : appUrl;
  const referralUrl = `${origin}/r/${encodeURIComponent(referralCode)}`;
  const shareText = customMessage.trim() || defaultInviteText;

  useEffect(() => {
    QRCode.toDataURL(referralUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#0266FC", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [referralUrl]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      toast.success("Recommendation link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy link");
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${referralUrl}`);
      setCopiedMessage(true);
      toast.success("Invite message and link copied");
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      toast.error("Unable to copy message");
    }
  }

  async function triggerNativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Join me on Campaignner",
          text: shareText,
          url: referralUrl,
        });
      } catch {
        // Cancelled by user
      }
    } else {
      await copyLink();
    }
  }

  function openExternalChannel(
    channel: "whatsapp" | "x" | "facebook" | "telegram"
  ) {
    const encodedUrl = encodeURIComponent(referralUrl);
    const encodedText = encodeURIComponent(shareText);
    const urls: Record<typeof channel, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${referralUrl}`)}`,
      x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    };
    window.open(urls[channel], "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Personal Referral Code
          </p>
          <p className="mt-2 text-xl font-bold font-mono text-[#0266FC]">
            {referralCode}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Unique Tracked Visits
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {summary.totalUniqueVisits.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Attributed Registrations
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {summary.attributedRegistrations.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Conversion Rate</p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#0266FC] tabular-nums">
            {summary.conversionRate}%
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#0266FC]">
            Your Peer-to-Peer Recommendation Link
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Share this link to invite friends and community members to explore
            Campaignner. You can also share directly from any verified
            candidate&apos;s profile to attach your referral code automatically.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="recommendation-invite-message"
              className="block text-xs font-medium text-slate-600"
            >
              Personalized invite message
            </label>
            <div className="flex items-center gap-3">
              {customMessage !== defaultInviteText && (
                <button
                  type="button"
                  onClick={() => setCustomMessage(defaultInviteText)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0266FC] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={copyMessage}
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
            id="recommendation-invite-message"
            rows={3}
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 focus:border-[#0266FC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0266FC]/15"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            readOnly
            value={referralUrl}
            aria-label="Personal recommendation link"
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-mono text-slate-800"
          />
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-3xl bg-[#0266FC] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0152CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy Link"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={triggerNativeShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Share2 className="h-3.5 w-3.5 text-[#0266FC]" />
            Device Share
          </button>
          <button
            type="button"
            onClick={() => openExternalChannel("whatsapp")}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            WhatsApp
          </button>
          <button
            type="button"
            onClick={() => openExternalChannel("x")}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            X (Twitter)
          </button>
          <button
            type="button"
            onClick={() => openExternalChannel("facebook")}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Facebook
          </button>
          <button
            type="button"
            onClick={() => openExternalChannel("telegram")}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Telegram
          </button>
          <button
            type="button"
            onClick={() => setShowQr((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <QrCode className="h-3.5 w-3.5 text-[#0266FC]" />
            {showQr ? "Hide QR Code" : "QR Code"}
          </button>
        </div>

        {showQr && qrDataUrl && (
          <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-4 sm:w-64">
            <img
              src={qrDataUrl}
              alt="Personal recommendation QR code"
              className="h-44 w-44 rounded border border-slate-200 bg-white p-2"
            />
            <a
              href={qrDataUrl}
              download={`campaignner-${referralCode}-qr.png`}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#0266FC] hover:underline"
            >
              <Download className="h-3.5 w-3.5" />
              Download QR Code PNG
            </a>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0266FC]" />
          <p className="text-xs leading-relaxed text-slate-600">
            Privacy guarantee: Campaignner only displays anonymized aggregate
            visit and sign-up counts. You will never see the names, emails, or
            political endorsement choices of anyone who visits or registers
            through your link.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-[#0266FC]">
            Anonymized Recommendation Log
          </h2>
        </div>
        {summary.history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No tracked referral visits recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Visits</th>
                  <th className="px-4 py-3">Attribution Status</th>
                  <th className="px-4 py-3">First Visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.history.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {row.destination}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                      {row.visitCount}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          row.status === "registered"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(row.firstVisitAt).toLocaleDateString("en-NG", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
