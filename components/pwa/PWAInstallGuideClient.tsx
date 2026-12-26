"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Globe,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  WifiOff,
  Zap,
} from "lucide-react";
import { usePWAInstall } from "./usePWAInstall";

type Platform = "android" | "ios";

function AndroidFrame({
  children,
  caption,
}: {
  children: React.ReactNode;
  caption?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-[230px]">
      <div className="rounded-[1.75rem] border-[5px] border-slate-900 bg-slate-900 p-1.5 shadow-lg">
        <div className="mx-auto mb-1.5 h-2 w-2 rounded-full bg-slate-700" />
        <div className="relative h-[300px] overflow-hidden rounded-[1.2rem] bg-white text-slate-900 flex flex-col">
          {children}
        </div>
        <div className="mx-auto mt-1.5 h-1 w-14 rounded-full bg-slate-700" />
      </div>
      {caption ? (
        <p className="mt-2 text-center text-[11px] font-medium text-slate-500">
          {caption}
        </p>
      ) : null}
    </div>
  );
}

function IOSFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[230px]">
      <div className="rounded-[2rem] border-[5px] border-slate-900 bg-slate-900 p-1.5 shadow-lg">
        <div className="relative h-[308px] overflow-hidden rounded-[1.45rem] bg-white text-slate-900 flex flex-col">
          {/* Dynamic Island */}
          <div className="flex items-center justify-between px-4 pt-2 pb-1 text-[9px] font-bold text-slate-900 shrink-0">
            <span>9:41</span>
            <div className="h-3.5 w-14 rounded-full bg-slate-950" />
            <span className="flex items-center gap-0.5">
              <span className="inline-block h-1.5 w-1 rounded-xs bg-slate-900" />
              <span className="inline-block h-2 w-1 rounded-xs bg-slate-900" />
              <span className="inline-block h-2.5 w-3.5 rounded-xs border border-slate-900 p-px">
                <span className="block h-full w-full rounded-[1px] bg-slate-900" />
              </span>
            </span>
          </div>
          {children}
          {/* Home Indicator */}
          <div className="mt-auto flex justify-center pb-1.5 pt-1 bg-transparent shrink-0">
            <div className="h-1 w-16 rounded-full bg-slate-900/25" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TapPulse({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-1.5 rounded-xl border-2 border-[#0266FC] animate-pulse ${className}`}
    />
  );
}

function AppTile({ highlight = false }: { highlight?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        {highlight && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-2xl border-2 border-[#0266FC] bg-[#0266FC]/10 animate-pulse"
          />
        )}
        <img
          src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
          alt="Campaignner app icon"
          className="relative h-11 w-11 rounded-xl shadow-sm object-contain"
        />
      </div>
      <span
        className={`text-[9px] font-semibold leading-tight ${
          highlight ? "text-[#0266FC]" : "text-slate-600"
        }`}
      >
        Campaignner
      </span>
    </div>
  );
}

function DummyTile({ color }: { color: string }) {
  return (
    <div className="flex flex-col items-center gap-1 opacity-75">
      <div className={`h-11 w-11 rounded-xl ${color}`} />
      <div className="h-1.5 w-8 rounded-full bg-slate-200" />
    </div>
  );
}

export function PWAInstallGuideClient() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const platform: Platform = selectedPlatform ?? (isIOS ? "ios" : "android");

  const androidSteps = [
    {
      step: 1,
      title: "Open Menu in Chrome",
      description:
        "Visit campaignner.com in Google Chrome and tap the three-dot menu icon in the top-right corner.",
      screen: (
        <AndroidFrame>
          {/* Chrome Toolbar */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-2.5 py-2 shrink-0">
            <div className="flex flex-1 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 border border-slate-200 text-[10px] text-slate-600 truncate">
              <Globe className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate font-medium">campaignner.com</span>
            </div>
            <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0266FC] text-white shadow-sm">
              <TapPulse className="rounded-xl" />
              <MoreVertical className="h-4 w-4" />
            </div>
          </div>

          {/* Mini App Preview */}
          <div className="flex-1 bg-[#0266FC] p-4 flex flex-col justify-center items-center text-center text-white space-y-2.5">
            <img
              src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
              alt="Campaignner"
              className="h-10 w-10 rounded-xl shadow-sm"
            />
            <p className="text-xs font-extrabold leading-tight">
              Your Voice. Your Support.
            </p>
            <span className="rounded-full bg-white px-3 py-1 text-[9px] font-bold text-[#0266FC]">
              Explore Candidates
            </span>
          </div>

          <div className="border-t border-slate-100 bg-white px-3 py-2 flex items-center justify-between">
            <div className="h-2 w-12 rounded-full bg-slate-200" />
            <div className="h-2 w-8 rounded-full bg-slate-200" />
          </div>
        </AndroidFrame>
      ),
    },
    {
      step: 2,
      title: 'Tap "Install app"',
      description:
        'In the Chrome menu, tap "Install app" (or "Add to Home screen" on some Android versions).',
      screen: (
        <AndroidFrame>
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-2.5 py-2 shrink-0 opacity-60">
            <div className="flex flex-1 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] text-slate-500">
              <Globe className="h-3 w-3 shrink-0" />
              <span>campaignner.com</span>
            </div>
            <MoreVertical className="h-4 w-4 text-slate-500" />
          </div>

          {/* Dropdown Menu Sheet */}
          <div className="relative flex-1 bg-slate-900/15 p-2.5">
            <div className="ml-auto w-[86%] rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl space-y-0.5 text-[10px]">
              <div className="px-3 py-1.5 text-slate-400">New tab</div>
              <div className="px-3 py-1.5 text-slate-400">Bookmarks</div>
              <div className="px-3 py-1.5 text-slate-400">Share...</div>
              <div className="relative mx-1.5 my-1 flex items-center gap-2 rounded-lg bg-[#0266FC] px-2.5 py-2 font-bold text-white shadow-sm">
                <TapPulse className="rounded-lg" />
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>Install app</span>
              </div>
              <div className="px-3 py-1.5 text-slate-400">Desktop site</div>
              <div className="px-3 py-1.5 text-slate-400">Settings</div>
            </div>
          </div>
        </AndroidFrame>
      ),
    },
    {
      step: 3,
      title: 'Confirm "Install"',
      description:
        'A confirmation popup appears with the Campaignner icon. Tap "Install" to add it to your device.',
      screen: (
        <AndroidFrame>
          <div className="flex-1 bg-slate-900/35 p-3 flex items-center justify-center">
            <div className="w-full rounded-2xl bg-white p-4 shadow-xl space-y-3">
              <p className="text-[11px] font-bold text-slate-900">
                Install app?
              </p>
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
                  alt="Campaignner"
                  className="h-10 w-10 rounded-xl shadow-xs shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 truncate">
                    Campaignner
                  </p>
                  <p className="text-[9px] text-slate-500 truncate">
                    campaignner.com
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <span className="px-2.5 py-1 text-[10px] font-medium text-slate-500">
                  Cancel
                </span>
                <div className="relative rounded-full bg-[#0266FC] px-3.5 py-1 text-[10px] font-bold text-white shadow-sm">
                  <TapPulse className="rounded-full" />
                  Install
                </div>
              </div>
            </div>
          </div>
        </AndroidFrame>
      ),
    },
    {
      step: 4,
      title: "Launch from Home Screen",
      description:
        "Tap the new Campaignner icon on your Android home screen or app drawer for full-screen access.",
      screen: (
        <AndroidFrame>
          <div className="flex-1 bg-gradient-to-b from-[#EFF6FF] via-white to-[#DBEAFE] p-4 flex flex-col justify-between">
            <div className="grid grid-cols-3 gap-x-2 gap-y-4 pt-3">
              <DummyTile color="bg-slate-200" />
              <DummyTile color="bg-sky-100" />
              <DummyTile color="bg-indigo-100" />
              <DummyTile color="bg-emerald-100" />
              <AppTile highlight />
              <DummyTile color="bg-amber-100" />
            </div>

            <div className="rounded-xl bg-white/90 border border-[#0266FC]/20 px-3 py-2 flex items-center justify-center gap-1.5 text-[10px] font-bold text-[#0266FC] shadow-xs">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Ready on Android
            </div>
          </div>
        </AndroidFrame>
      ),
    },
  ];

  const iosSteps = [
    {
      step: 1,
      title: "Tap Share in Safari",
      description:
        "Open campaignner.com in Safari on your iPhone or iPad, then tap the Share icon at the bottom toolbar.",
      screen: (
        <IOSFrame>
          <div className="flex-1 bg-[#0266FC] p-4 flex flex-col justify-center items-center text-center text-white space-y-2">
            <img
              src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
              alt="Campaignner"
              className="h-10 w-10 rounded-xl shadow-sm"
            />
            <p className="text-xs font-extrabold leading-tight">
              Your Voice. Your Support.
            </p>
            <span className="rounded-full bg-white px-3 py-1 text-[9px] font-bold text-[#0266FC]">
              Endorse · Share
            </span>
          </div>

          {/* Safari Bottom Bar */}
          <div className="border-t border-slate-200 bg-slate-50 px-3 py-2 space-y-1.5 shrink-0">
            <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-center text-[9px] font-medium text-slate-600">
              campaignner.com
            </div>
            <div className="flex items-center justify-around text-slate-400">
              <span className="text-xs">&lt;</span>
              <span className="text-xs">&gt;</span>
              <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#0266FC] text-white shadow-sm">
                <TapPulse className="rounded-lg" />
                <Share className="h-3.5 w-3.5" />
              </div>
              <span className="h-3 w-3 rounded-xs border border-slate-300" />
              <span className="h-3 w-3 rounded-xs border border-slate-300" />
            </div>
          </div>
        </IOSFrame>
      ),
    },
    {
      step: 2,
      title: 'Tap "Add to Home Screen"',
      description:
        'Scroll down inside the iOS Share Sheet and select "Add to Home Screen".',
      screen: (
        <IOSFrame>
          <div className="flex-1 bg-slate-900/20 flex flex-col justify-end pt-6">
            <div className="rounded-t-2xl bg-slate-50 border-t border-slate-200 p-3 space-y-2 shadow-inner">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <img
                  src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
                  alt="Campaignner"
                  className="h-8 w-8 rounded-lg shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-slate-900 truncate">
                    Campaignner
                  </p>
                  <p className="text-[8px] text-slate-500 truncate">
                    campaignner.com
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-[9px]">
                <div className="rounded-lg bg-white px-2.5 py-1.5 text-slate-400">
                  Copy Link
                </div>
                <div className="rounded-lg bg-white px-2.5 py-1.5 text-slate-400">
                  Add Bookmark
                </div>
                <div className="relative flex items-center justify-between rounded-lg bg-[#0266FC] px-2.5 py-2 font-bold text-white shadow-sm">
                  <TapPulse className="rounded-lg" />
                  <span>Add to Home Screen</span>
                  <PlusSquare className="h-3.5 w-3.5 shrink-0" />
                </div>
                <div className="rounded-lg bg-white px-2.5 py-1.5 text-slate-400">
                  Add to Reading List
                </div>
              </div>
            </div>
          </div>
        </IOSFrame>
      ),
    },
    {
      step: 3,
      title: 'Tap "Add" to Confirm',
      description:
        'Keep the name "Campaignner" and tap "Add" in the top-right corner of the dialog.',
      screen: (
        <IOSFrame>
          <div className="flex-1 bg-slate-50 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-2.5 text-[9px]">
              <span className="text-slate-500 font-medium">Cancel</span>
              <span className="font-bold text-slate-900">Add to Home</span>
              <div className="relative rounded-md bg-[#0266FC] px-2 py-0.5 font-bold text-white shadow-xs">
                <TapPulse className="rounded-md" />
                Add
              </div>
            </div>

            <div className="p-3.5 pt-5 space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <img
                  src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
                  alt="Campaignner"
                  className="h-11 w-11 rounded-xl shadow-xs shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-extrabold text-slate-900">
                    Campaignner
                  </p>
                  <div className="h-px bg-slate-100" />
                  <p className="text-[9px] text-slate-500 truncate">
                    https://campaignner.com
                  </p>
                </div>
              </div>

              <p className="text-center text-[9px] leading-relaxed text-slate-500 px-1">
                An icon will be added to your home screen for quick full-screen
                access to Campaignner.
              </p>
            </div>
          </div>
        </IOSFrame>
      ),
    },
    {
      step: 4,
      title: "Launch from Home Screen",
      description:
        "Tap the Campaignner icon on your iPhone or iPad home screen to open the app seamlessly.",
      screen: (
        <IOSFrame>
          <div className="flex-1 bg-gradient-to-b from-[#EFF6FF] via-white to-[#DBEAFE] p-4 flex flex-col justify-between">
            <div className="grid grid-cols-3 gap-x-2 gap-y-4 pt-3">
              <DummyTile color="bg-sky-100" />
              <DummyTile color="bg-rose-100" />
              <DummyTile color="bg-slate-200" />
              <AppTile highlight />
              <DummyTile color="bg-emerald-100" />
              <DummyTile color="bg-amber-100" />
            </div>

            <div className="rounded-xl bg-white/90 border border-[#0266FC]/20 px-3 py-2 flex items-center justify-center gap-1.5 text-[10px] font-bold text-[#0266FC] shadow-xs">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Ready on iOS
            </div>
          </div>
        </IOSFrame>
      ),
    },
  ];

  const activeSteps = platform === "android" ? androidSteps : iosSteps;

  return (
    <div className="space-y-10">
      {/* Live Install CTA Card */}
      <div className="rounded-2xl border border-[#0266FC]/20 bg-white p-6 sm:p-7 shadow-xs flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <img
            src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
            alt="Campaignner app icon"
            className="h-14 w-14 shrink-0 rounded-2xl shadow-sm object-contain"
          />
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-slate-900">
              {isInstalled
                ? "Campaignner is already installed"
                : "Get Campaignner on your phone"}
            </h2>
            <p className="text-sm text-slate-600 max-w-xl">
              {isInstalled
                ? "You are currently running Campaignner as an installed app. Use it anytime straight from your home screen."
                : "Install Campaignner for faster loading, full-screen civic browsing, and one-tap access from your home screen."}
            </p>
          </div>
        </div>

        {isInstallable && !isInstalled && (
          <button
            type="button"
            onClick={install}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0266FC] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0152CC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Install Now
          </button>
        )}
      </div>

      {/* Platform Switcher */}
      <div className="flex flex-col items-center gap-4">
        <div
          role="tablist"
          aria-label="Choose device platform"
          className="inline-flex rounded-full border border-slate-200 bg-white p-1.5 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={platform === "android"}
            onClick={() => setSelectedPlatform("android")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              platform === "android"
                ? "bg-[#0266FC] text-white shadow-xs"
                : "text-slate-600 hover:text-[#0266FC]"
            }`}
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            Android (Chrome)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={platform === "ios"}
            onClick={() => setSelectedPlatform("ios")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              platform === "ios"
                ? "bg-[#0266FC] text-white shadow-xs"
                : "text-slate-600 hover:text-[#0266FC]"
            }`}
          >
            <Share className="h-4 w-4" aria-hidden="true" />
            iOS (Safari)
          </button>
        </div>

        <p className="text-center text-sm text-slate-600">
          {platform === "android"
            ? "Recommended browser: Google Chrome or Microsoft Edge on Android."
            : "Important: Open Campaignner in Safari on iPhone or iPad to add to Home Screen."}
        </p>
      </div>

      {/* 4-Step Graphical Storyboard */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {activeSteps.map((item) => (
          <article
            key={`${platform}-${item.step}`}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0266FC] text-xs font-extrabold text-white">
                {item.step}
              </span>
              <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                {item.title}
              </h3>
            </div>

            <div className="mb-4">{item.screen}</div>

            <p className="mt-auto text-xs leading-relaxed text-slate-600 text-center">
              {item.description}
            </p>
          </article>
        ))}
      </div>

      {/* Benefits Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-3">
          <Zap className="h-5 w-5 shrink-0 text-[#0266FC] mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Instant Access</h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Launch Campaignner directly from your home screen with zero app
              store downloads.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-3">
          <Sparkles className="h-5 w-5 shrink-0 text-[#0266FC] mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Full-Screen Feel</h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Clean native-style display with bottom navigation tailored for
              phones.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-3">
          <WifiOff className="h-5 w-5 shrink-0 text-[#0266FC] mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Offline Ready</h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Lightweight caching helps keep the app responsive even on slower
              mobile networks.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/candidates"
          className="inline-flex items-center justify-center rounded-full bg-[#0266FC] px-6 py-3 text-sm font-bold text-white hover:bg-[#0152CC] transition-colors"
        >
          Browse Candidates
        </Link>
        <Link
          href="/how-it-works"
          className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0266FC] hover:bg-slate-50 transition-colors"
        >
          See How It Works
        </Link>
      </div>
    </div>
  );
}
