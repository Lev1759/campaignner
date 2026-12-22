"use client";

import { useEffect, useState } from "react";

const SPLASH_SESSION_KEY = "campaignner_mobile_splash_seen";

export function MobileSplashScreen() {
  const [phase, setPhase] = useState<"visible" | "fading" | "hidden">("visible");

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SPLASH_SESSION_KEY) === "1";
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }

    const fadeDelay = alreadySeen ? 0 : 900;
    const hideDelay = alreadySeen ? 120 : 1250;

    const fadeTimer = window.setTimeout(() => {
      setPhase("fading");
    }, fadeDelay);

    const hideTimer = window.setTimeout(() => {
      setPhase("hidden");
    }, hideDelay);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Campaignner"
      className={`md:hidden fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0266FC] px-6 text-white transition-opacity duration-300 ease-out ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <img
          src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
          alt="Campaignner"
          referrerPolicy="no-referrer"
          className="h-24 w-24 animate-pulse rounded-2xl object-contain"
        />
        <p className="mt-5 text-xl font-extrabold tracking-tight text-white">
          Campaignner
        </p>
        <p className="mt-1.5 text-xs font-medium text-white/85">
          Your Voice. Your Support. Your Choice.
        </p>
      </div>
    </div>
  );
}
