"use client";

import type { ReactNode } from "react";
import {
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Home,
  Lock,
  Mail,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  ThumbsUp,
  User,
  UserPlus,
  Users,
  Wifi,
} from "lucide-react";

/**
 * Reusable realistic iPhone (iOS) bezel shell with Dynamic Island,
 * status bar, hardware side buttons, and home indicator.
 */
export function IPhoneMockup({
  children,
  darkStatusBar = false,
  className = "",
}: {
  children: ReactNode;
  darkStatusBar?: boolean;
  className?: string;
}) {
  const statusColor = darkStatusBar ? "text-slate-900" : "text-white";
  const barFill = darkStatusBar ? "bg-slate-900" : "bg-white";
  const batteryBorder = darkStatusBar ? "border-slate-900/50" : "border-white/55";
  const batteryCap = darkStatusBar ? "bg-slate-900/50" : "bg-white/55";

  return (
    <div
      className={`relative mx-auto w-[288px] sm:w-[304px] select-none ${className}`}
    >
      {/* Left hardware buttons (Action + Volume) */}
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[92px] h-7 w-[3px] rounded-l-sm bg-slate-700"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[134px] h-12 w-[3px] rounded-l-sm bg-slate-700"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[192px] h-12 w-[3px] rounded-l-sm bg-slate-700"
      />
      {/* Right hardware button (Power) */}
      <span
        aria-hidden="true"
        className="absolute -right-[3px] top-[148px] h-16 w-[3px] rounded-r-sm bg-slate-700"
      />

      {/* Outer titanium bezel */}
      <div className="rounded-[48px] bg-[#0B1220] p-[9px] shadow-[0_30px_70px_-18px_rgba(2,18,64,0.52)] ring-1 ring-white/25">
        {/* Inner OLED viewport */}
        <div className="relative h-[590px] sm:h-[612px] w-full overflow-hidden rounded-[39px] bg-[#f8fafc] flex flex-col">
          {/* Dynamic Island */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[9px] z-30 flex h-[24px] w-[88px] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-2"
          >
            <span className="h-[8px] w-[8px] rounded-full bg-[#1e293b] ring-1 ring-slate-700/80" />
          </div>

          {/* iOS Status Bar */}
          <div
            aria-hidden="true"
            className={`relative z-20 flex h-[40px] shrink-0 items-center justify-between px-6 pt-1 text-[11px] font-semibold ${statusColor}`}
          >
            <span className="font-mono tabular-nums tracking-tight">9:41</span>
            <div className="flex items-center gap-1.5">
              {/* Cellular bars */}
              <div className="flex items-end gap-[1.5px] h-[10px]">
                <span className={`h-[4px] w-[2px] rounded-xs ${barFill}`} />
                <span className={`h-[6px] w-[2px] rounded-xs ${barFill}`} />
                <span className={`h-[8px] w-[2px] rounded-xs ${barFill}`} />
                <span className={`h-[10px] w-[2px] rounded-xs ${barFill}`} />
              </div>
              <Wifi className="h-3 w-3" strokeWidth={2.4} />
              {/* Battery */}
              <div className="flex items-center gap-[1px]">
                <div
                  className={`flex h-[10px] w-[19px] items-center rounded-[3px] border p-[1px] ${batteryBorder}`}
                >
                  <div className={`h-full w-[82%] rounded-[1.5px] ${barFill}`} />
                </div>
                <span className={`h-[4px] w-[1.5px] rounded-r-xs ${batteryCap}`} />
              </div>
            </div>
          </div>

          {/* Screen content */}
          <div className="relative flex flex-1 flex-col overflow-hidden">
            {children}
          </div>

          {/* iOS Home Indicator */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[6px] left-1/2 z-30 h-[4px] w-[108px] -translate-x-1/2 rounded-full bg-slate-900/25"
          />
        </div>
      </div>
    </div>
  );
}

function MockBottomNav({
  active,
}: {
  active: "home" | "candidates" | "analytics" | "you";
}) {
  const items: Array<{
    id: "home" | "candidates" | "analytics" | "you";
    label: string;
    Icon: typeof Home;
  }> = [
    { id: "home", label: "Home", Icon: Home },
    { id: "candidates", label: "Candidates", Icon: Users },
    { id: "analytics", label: "Analytics", Icon: BarChart3 },
    { id: "you", label: "You", Icon: User },
  ];

  return (
    <div className="mt-auto grid grid-cols-4 border-t border-slate-200 bg-white px-2 pt-2 pb-4">
      {items.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <div
            key={id}
            className={`flex flex-col items-center gap-0.5 text-[9.5px] font-semibold ${
              isActive ? "text-[#0266FC]" : "text-slate-400"
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={isActive ? 2.4 : 1.9} />
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

function MockHeader({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center justify-between px-4 pb-2.5 pt-1 text-white">
      <div className="flex items-center gap-2">
        <img
          src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
          alt="Campaignner"
          referrerPolicy="no-referrer"
          className="h-6 w-6 rounded-md object-contain"
        />
        <span className="text-[13px] font-extrabold tracking-tight text-white">
          Campaignner
        </span>
      </div>
      {subtitle ? (
        <span className="text-[10px] font-medium text-white/80">{subtitle}</span>
      ) : null}
    </div>
  );
}

/* ---------- Screen 1: Candidate Discovery ---------- */
export function DiscoveryScreenMock() {
  return (
    <div className="flex h-full flex-col bg-[#f8fafc] text-slate-900">
      <div className="bg-[#0266FC] -mt-[40px] pt-[40px] pb-3.5 rounded-b-[20px]">
        <MockHeader subtitle="Directory" />
        <div className="px-4 pt-1">
          <p className="text-[15px] font-extrabold tracking-tight text-white">
            Explore Candidates
          </p>
          <p className="text-[10.5px] text-white/80">
            Approved 2027 profiles across Nigeria
          </p>
          <div className="mt-2.5 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-slate-500 shadow-xs">
            <Search className="h-3.5 w-3.5 text-[#0266FC]" />
            <span className="text-[11px]">Search name, party, or state…</span>
          </div>
        </div>
      </div>

      {/* Filter row */}
      <div className="flex items-center gap-1.5 px-4 pt-3 pb-1 text-[10px] font-semibold">
        <span className="rounded-lg bg-[#0266FC] px-2.5 py-1 text-white">
          All
        </span>
        <span className="rounded-lg bg-slate-200/75 px-2.5 py-1 text-slate-700">
          President
        </span>
        <span className="rounded-lg bg-slate-200/75 px-2.5 py-1 text-slate-700">
          CFP
        </span>
        <span className="rounded-lg bg-slate-200/75 px-2.5 py-1 text-slate-700">
          PWP
        </span>
      </div>

      {/* Candidate Cards */}
      <div className="flex-1 space-y-2.5 px-4 py-2 overflow-hidden">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 p-2.5">
            <img
              src="/images/mockups/mock-chinedu.jpg"
              alt="Chinedu Okafor"
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-xl object-cover object-top bg-slate-100"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-bold text-slate-900">
                Chinedu Okafor
              </p>
              <p className="text-[10px] text-slate-500">CFP · President</p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[10px] font-medium text-slate-600">
                  <strong className="font-mono font-bold text-[#0266FC] tabular-nums">
                    1,240
                  </strong>{" "}
                  endorsements
                </span>
                <span className="rounded-full bg-[#0266FC] px-2.5 py-0.5 text-[9.5px] font-bold text-white">
                  View
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 p-2.5">
            <img
              src="/images/mockups/mock-amina.jpg"
              alt="Amina Bello"
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-xl object-cover object-top bg-slate-100"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-bold text-slate-900">
                Amina Bello
              </p>
              <p className="text-[10px] text-slate-500">PWP · President</p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[10px] font-medium text-slate-600">
                  <strong className="font-mono font-bold text-[#0266FC] tabular-nums">
                    1,215
                  </strong>{" "}
                  endorsements
                </span>
                <span className="rounded-full bg-[#0266FC] px-2.5 py-0.5 text-[9.5px] font-bold text-white">
                  View
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 p-2.5">
            <img
              src="/images/mockups/mock-tunde.jpg"
              alt="Tunde Adeyemi"
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-xl object-cover object-top bg-slate-100"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-bold text-slate-900">
                Tunde Adeyemi
              </p>
              <p className="text-[10px] text-slate-500">GDA · President</p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[10px] font-medium text-slate-600">
                  <strong className="font-mono font-bold text-[#0266FC] tabular-nums">
                    1,198
                  </strong>{" "}
                  endorsements
                </span>
                <span className="rounded-full bg-[#0266FC] px-2.5 py-0.5 text-[9.5px] font-bold text-white">
                  View
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 p-2.5">
            <img
              src="/images/mockups/mock-ngozi.jpg"
              alt="Ngozi Eze"
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-xl object-cover object-top bg-slate-100"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-bold text-slate-900">
                Ngozi Eze
              </p>
              <p className="text-[10px] text-slate-500">UCP · President</p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[10px] font-medium text-slate-600">
                  <strong className="font-mono font-bold text-[#0266FC] tabular-nums">
                    1,180
                  </strong>{" "}
                  endorsements
                </span>
                <span className="rounded-full bg-[#0266FC] px-2.5 py-0.5 text-[9.5px] font-bold text-white">
                  View
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MockBottomNav active="candidates" />
    </div>
  );
}

/* ---------- Screen 2: Authentication ---------- */
export function AuthScreenMock() {
  return (
    <div className="flex h-full flex-col bg-[#f8fafc] text-slate-900">
      <div className="flex flex-1 flex-col justify-center px-5 pt-2 pb-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0266FC] shadow-sm">
            <img
              src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
              alt="Campaignner"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-lg object-contain"
            />
          </div>
          <h4 className="mt-3 text-[16px] font-extrabold tracking-tight text-slate-900">
            Sign in to Campaignner
          </h4>
          <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">
            One account keeps every public endorsement fair and under your
            control.
          </p>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          {/* Google OAuth row */}
          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-semibold text-slate-800">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0266FC] text-[9px] font-bold text-white">
              G
            </span>
            <span>Continue with Google</span>
          </div>

          <div className="flex items-center gap-2 text-[9.5px] text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            <span>or use email</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-700">
              Email address
            </span>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>citizen@example.com</span>
            </div>
          </div>

          <div className="flex items-center justify-center rounded-2xl bg-[#0266FC] py-2.5 text-[11.5px] font-bold text-white">
            Continue Securely
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#E3F2FD] px-3 py-2.5 text-[9.5px] leading-relaxed text-[#0266FC]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Private authentication prevents duplicate endorsements. Your account
            email is never shown publicly.
          </span>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[9.5px] text-slate-400">
          <Lock className="h-3 w-3" />
          <span>Protected citizen session</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Screen 3: Public Endorsement ---------- */
export function EndorseScreenMock() {
  return (
    <div className="flex h-full flex-col bg-[#f8fafc] text-slate-900">
      {/* Candidate Header */}
      <div className="relative -mt-[40px] h-[210px] w-full shrink-0 overflow-hidden bg-[#0266FC]">
        <img
          src="/images/mockups/mock-amina.jpg"
          alt="Amina Bello"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-slate-950/35"
        />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <p className="text-[10px] font-medium text-white/85">
            PWP · President · 2027 Cycle
          </p>
          <p className="text-[16px] font-extrabold leading-tight">
            Amina Bello
          </p>
        </div>
      </div>

      {/* Action Sheet / Confirmation Card */}
      <div className="relative flex-1 px-4 pt-3.5 pb-2 space-y-3 overflow-hidden">
        <div className="rounded-2xl border border-[#0266FC]/25 bg-white p-3.5 shadow-sm space-y-2.5">
          <div className="flex items-center gap-2 text-[#0266FC]">
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
            <p className="text-[12px] font-extrabold">
              Endorsement Recorded
            </p>
          </div>
          <p className="text-[10px] leading-relaxed text-slate-600">
            Your voluntary public support for{" "}
            <strong className="text-slate-900">Amina Bello</strong> is now
            active. This is not an official election vote, and you can withdraw
            at any time.
          </p>
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
            <div>
              <p className="font-mono text-[14px] font-bold text-[#0266FC] tabular-nums">
                1,216
              </p>
              <p className="text-[9.5px] text-slate-500">public endorsements</p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0266FC] px-3.5 py-2 text-[10.5px] font-bold text-white">
              <ThumbsUp className="h-3.5 w-3.5" />
              <span>Endorsed</span>
            </div>
          </div>
        </div>

        {/* Next action prompt */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
          <p className="text-[10.5px] font-bold text-slate-900">
            Ready to tell your circle?
          </p>
          <p className="text-[9.5px] leading-relaxed text-slate-500">
            &ldquo;I just endorsed Amina Bello on Campaignner. View their
            profile and decide for yourself.&rdquo;
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="flex items-center justify-center gap-1 rounded-xl bg-[#E3F2FD] py-2 text-[10px] font-bold text-[#0266FC]">
              <Share2 className="h-3 w-3" />
              <span>Share</span>
            </div>
            <div className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-2 text-[10px] font-bold text-slate-700">
              <UserPlus className="h-3 w-3" />
              <span>Recommend</span>
            </div>
          </div>
        </div>
      </div>

      <MockBottomNav active="candidates" />
    </div>
  );
}

/* ---------- Screen 4: Share & Recommend ---------- */
export function RecommendScreenMock() {
  return (
    <div className="flex h-full flex-col bg-[#f8fafc] text-slate-900">
      <div className="bg-[#0266FC] -mt-[40px] pt-[40px] pb-3.5 rounded-b-[20px]">
        <MockHeader subtitle="Recommend" />
        <div className="px-4 pt-1">
          <p className="text-[15px] font-extrabold tracking-tight text-white">
            Recommend to Friends
          </p>
          <p className="text-[10.5px] text-white/80">
            Recipients always choose independently
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 px-4 pt-3 pb-2 overflow-hidden">
        {/* Editable message preview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/mockups/mock-tunde.jpg"
              alt="Tunde Adeyemi"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover object-top"
            />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-slate-900">
                Tunde Adeyemi
              </p>
              <p className="text-[9.5px] text-slate-500">GDA · President</p>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 text-[9.5px] leading-relaxed text-slate-700 border border-slate-100">
            Join me in exploring Tunde Adeyemi&apos;s profile for President on
            Campaignner and make your own independent choice.
          </div>
        </div>

        {/* Personal referral link */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2">
          <p className="text-[10px] font-bold text-slate-700">
            Your personal referral link
          </p>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2">
            <span className="truncate font-mono text-[9.5px] text-slate-700">
              campaignner.com/r/CAMP-27
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0266FC] px-2 py-1 text-[9px] font-bold text-white">
              <Copy className="h-2.5 w-2.5" />
              Copy
            </span>
          </div>
        </div>

        {/* Share destinations */}
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {["WhatsApp", "X", "Facebook", "Telegram"].map((dest) => (
            <div
              key={dest}
              className="rounded-xl border border-slate-200 bg-white py-2 text-[9px] font-semibold text-slate-700"
            >
              {dest}
            </div>
          ))}
        </div>

        {/* QR Share card */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FD] text-[#0266FC]">
            <QrCode className="h-8 w-8" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold text-slate-900">
              Scan to explore
            </p>
            <p className="text-[9.5px] text-slate-500">
              Share your link at town halls or community meetings.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-1 text-[9.5px] text-slate-500">
          <Check className="h-3 w-3 shrink-0 text-[#0266FC]" />
          <span>Aggregate visit counts only—choices remain private.</span>
        </div>
      </div>

      <MockBottomNav active="you" />
    </div>
  );
}

/* ---------- Screen 5: Live Civic Analytics ---------- */
export function AnalyticsScreenMock() {
  const bars = [
    { label: "D1", e: 36, s: 22 },
    { label: "D2", e: 52, s: 38 },
    { label: "D3", e: 44, s: 30 },
    { label: "D4", e: 68, s: 46 },
    { label: "D5", e: 82, s: 58 },
    { label: "D6", e: 96, s: 70 },
  ];

  return (
    <div className="flex h-full flex-col bg-[#f8fafc] text-slate-900">
      <div className="bg-[#0266FC] -mt-[40px] pt-[40px] pb-3.5 rounded-b-[20px]">
        <MockHeader subtitle="Live Analytics" />
        <div className="px-4 pt-1">
          <p className="text-[15px] font-extrabold tracking-tight text-white">
            Live Civic Activity
          </p>
          <p className="text-[10.5px] text-white/80">
            Real-time endorsements &amp; 2027 countdown
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 px-4 pt-3 pb-2 overflow-hidden">
        {/* 2x2 KPIs */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-200 bg-white p-2.5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[14px] font-bold text-[#0266FC] tabular-nums">
                14
              </p>
              <ThumbsUp className="h-3.5 w-3.5 text-[#0266FC]" />
            </div>
            <p className="mt-0.5 text-[9.5px] font-semibold text-slate-600">
              Endorsements
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-2.5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[14px] font-bold text-[#0266FC] tabular-nums">
                12
              </p>
              <Share2 className="h-3.5 w-3.5 text-[#0266FC]" />
            </div>
            <p className="mt-0.5 text-[9.5px] font-semibold text-slate-600">
              Shares
            </p>
          </div>
        </div>

        {/* Miniature Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10.5px] font-bold text-slate-900">
              Activity Trend
            </p>
            <div className="flex items-center gap-2 text-[8.5px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-[#0266FC]" />
                Endorse
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-sky-400" />
                Share
              </span>
            </div>
          </div>
          <div className="flex h-[84px] items-end justify-between gap-2 px-1">
            {bars.map((b) => (
              <div
                key={b.label}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <div className="flex h-[68px] w-full items-end justify-center gap-1">
                  <span
                    className="w-[7px] rounded-t-xs bg-[#0266FC]"
                    style={{ height: `${b.e}%` }}
                  />
                  <span
                    className="w-[7px] rounded-t-xs bg-sky-400"
                    style={{ height: `${b.s}%` }}
                  />
                </div>
                <span className="font-mono text-[8px] text-slate-400">
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2027 Election Countdown mini card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold text-[#0266FC]">
              2027 Election Countdown
            </p>
            <span className="text-[8.5px] font-medium text-slate-500">
              Jan 16, 2027
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {[
              { value: "25", unit: "Days" },
              { value: "03", unit: "Hrs" },
              { value: "33", unit: "Min" },
              { value: "42", unit: "Sec" },
            ].map((t) => (
              <div
                key={t.unit}
                className="rounded-lg bg-[#E3F2FD] py-1.5 px-1"
              >
                <p className="font-mono text-[12px] font-bold text-[#0266FC] tabular-nums leading-none">
                  {t.value}
                </p>
                <p className="mt-1 text-[7.5px] font-semibold text-slate-600">
                  {t.unit}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Sample candidate preview rows */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="/images/mockups/mock-ngozi.jpg"
                alt="Ngozi Eze"
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-full object-cover object-top"
              />
              <div className="min-w-0">
                <p className="truncate text-[10px] font-bold text-slate-900">
                  Ngozi Eze
                </p>
                <p className="text-[8.5px] text-slate-500">UCP · President</p>
              </div>
            </div>
            <span className="font-mono text-[10px] font-bold text-[#0266FC] tabular-nums">
              1,180
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="/images/mockups/mock-chinedu.jpg"
                alt="Chinedu Okafor"
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-full object-cover object-top"
              />
              <div className="min-w-0">
                <p className="truncate text-[10px] font-bold text-slate-900">
                  Chinedu Okafor
                </p>
                <p className="text-[8.5px] text-slate-500">CFP · President</p>
              </div>
            </div>
            <span className="font-mono text-[10px] font-bold text-[#0266FC] tabular-nums">
              1,240
            </span>
          </div>
        </div>
      </div>

      <MockBottomNav active="analytics" />
    </div>
  );
}
