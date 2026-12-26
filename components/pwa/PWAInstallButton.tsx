"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, X } from "lucide-react";
import { usePWAInstall } from "./usePWAInstall";

export function PWAInstallButton({
  compact = false,
  dark = false,
}: {
  compact?: boolean;
  dark?: boolean;
}) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const btnStyle = dark
    ? "border-white bg-white text-[#0266FC] hover:bg-white/90 rounded-3xl"
    : "border-slate-300 bg-white text-[#0266FC] hover:bg-slate-50 rounded-3xl";
  const iconStyle = "text-[#0266FC]";

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 font-semibold ${btnStyle} ${
          compact ? "px-4 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
        }`}
      >
        <Download className={`w-3.5 h-3.5 ${iconStyle}`} />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 rounded-lg border transition-colors whitespace-nowrap shrink-0 font-medium ${btnStyle} ${
            compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
          }`}
        >
          <Download className={`w-3.5 h-3.5 ${iconStyle}`} />
          Install App
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
              <div className="flex items-center justify-between gap-4">
                <h3
                  id="ios-install-title"
                  className="text-base font-semibold text-[#0266FC]"
                >
                  Install Campaignner on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close instructions"
                  className="p-1 text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-slate-600 list-decimal list-inside">
                <li>
                  Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> to install Campaignner.
                </li>
              </ol>
              <div className="mt-5 flex flex-col gap-2">
                <Link
                  href="/install"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 text-center text-sm font-medium text-[#0266FC] hover:bg-slate-50 transition-colors"
                >
                  View Full Android &amp; iOS Guide
                </Link>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full rounded-lg bg-[#0266FC] py-2 text-sm font-medium text-white hover:bg-[#0152CC] transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <Link
      href="/install"
      className={`inline-flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 font-semibold ${btnStyle} ${
        compact ? "px-4 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
      }`}
    >
      <Download className={`w-3.5 h-3.5 ${iconStyle}`} />
      Install Guide
    </Link>
  );
}
