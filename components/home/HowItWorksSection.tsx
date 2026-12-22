"use client";

import { useState, type ComponentType, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Lock,
  Search,
  Share2,
  ThumbsUp,
  type LucideIcon,
} from "lucide-react";
import {
  AnalyticsScreenMock,
  AuthScreenMock,
  DiscoveryScreenMock,
  EndorseScreenMock,
  IPhoneMockup,
  RecommendScreenMock,
} from "./HowItWorksPhoneScreens";

interface WalkthroughStep {
  id: string;
  number: string;
  label: string;
  title: string;
  summary: string;
  detail: string;
  highlights: string[];
  darkStatusBar: boolean;
  Icon: LucideIcon;
  Screen: ComponentType;
}

const STEPS: WalkthroughStep[] = [
  {
    id: "discover",
    number: "01",
    label: "Candidate Discovery",
    title: "Search and compare approved candidates in seconds",
    summary:
      "Browse verified and approved profiles by name, political party, office, state, or constituency.",
    detail:
      "Every listed candidate has structured profile details—biography, running mate, qualifications, and campaign priorities—so citizens can compare side by side before taking action.",
    highlights: [
      "Fast search across parties, offices, and constituencies",
      "Real-time featured candidate updates",
    ],
    darkStatusBar: false,
    Icon: Search,
    Screen: DiscoveryScreenMock,
  },
  {
    id: "authenticate",
    number: "02",
    label: "Secure Authentication",
    title: "Sign in privately to keep every endorsement fair",
    summary:
      "Create an account or continue securely with Google or email in under a minute.",
    detail:
      "Authentication stops duplicate endorsements while protecting your personal details. Your email is never shown publicly on candidate pages or referral links.",
    highlights: [
      "One active endorsement per candidate per account",
      "Email and identity details stay private",
    ],
    darkStatusBar: true,
    Icon: Lock,
    Screen: AuthScreenMock,
  },
  {
    id: "endorse",
    number: "03",
    label: "Public Endorsement",
    title: "Confirm voluntary support with full control",
    summary:
      "Review the clear disclosure prompt and record your public endorsement with a single tap.",
    detail:
      "Endorsements express voluntary public support on Campaignner—never an official ballot or vote. You can withdraw or re-endorse any candidate whenever your view changes.",
    highlights: [
      "Explicit confirmation prompt before recording",
      "Withdraw or re-endorse anytime from your dashboard",
    ],
    darkStatusBar: false,
    Icon: ThumbsUp,
    Screen: EndorseScreenMock,
  },
  {
    id: "recommend",
    number: "04",
    label: "Share & Recommend",
    title: "Introduce candidates to your circle with a personal link",
    summary:
      "Share profiles via WhatsApp, X, Facebook, Telegram, QR code, or a personalized referral link.",
    detail:
      "After endorsing, you can optionally share a ready-made sentence publicly or edit it to fit your voice. Recipients browse freely and make their own independent decision.",
    highlights: [
      "Ready-to-edit share text and scannable QR code",
      "Aggregate referral stats without exposing choices",
    ],
    darkStatusBar: false,
    Icon: Share2,
    Screen: RecommendScreenMock,
  },
  {
    id: "analytics",
    number: "05",
    label: "Live Civic Analytics",
    title: "Follow real-time momentum and the 2027 countdown",
    summary:
      "Track live endorsements, shares, recommendations, party representation, and the election clock.",
    detail:
      "All charts and totals are computed directly from live platform records and refresh automatically so citizens can observe civic participation transparently.",
    highlights: [
      "7-day trend, candidate comparison, and party charts",
      "Live countdown clock to Nigeria's 2027 elections",
    ],
    darkStatusBar: false,
    Icon: BarChart3,
    Screen: AnalyticsScreenMock,
  },
];

interface HowItWorksSectionProps {
  variant?: "onDark" | "onLight";
  embedded?: boolean;
}

export function HowItWorksSection({
  variant = "onDark",
  embedded = false,
}: HowItWorksSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const prefersReducedMotion = useReducedMotion();

  const isLight = variant === "onLight";
  const current = STEPS[activeIndex];
  const prevStep = STEPS[(activeIndex - 1 + STEPS.length) % STEPS.length];
  const nextStep = STEPS[(activeIndex + 1) % STEPS.length];
  const ActiveScreen = current.Screen;

  function goTo(index: number) {
    const normalized = (index + STEPS.length) % STEPS.length;
    if (normalized === activeIndex) return;
    setDirection(normalized > activeIndex ? 1 : -1);
    setActiveIndex(normalized);
  }

  function handlePrev() {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + STEPS.length) % STEPS.length);
  }

  function handleNext() {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % STEPS.length);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x < -55 || info.velocity.x < -380) {
      handleNext();
    } else if (info.offset.x > 55 || info.velocity.x > 380) {
      handlePrev();
    }
  }

  const wrapperClass = embedded
    ? "w-full"
    : isLight
    ? "bg-[#f8fafc] border-y border-slate-200 scroll-mt-16"
    : "bg-[#0266FC] border-y border-white/20 scroll-mt-16";

  const containerClass = embedded
    ? "w-full"
    : "mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24";

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`${wrapperClass} focus:outline-none`}
    >
      <div className={containerClass}>
        {/* Section Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p
              className={`text-sm font-semibold ${
                isLight ? "text-[#0266FC]" : "text-white/90"
              }`}
            >
              How It Works
            </p>
            <h2
              id="how-it-works-heading"
              className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl text-balance ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              Five simple steps from discovery to civic impact.
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`font-mono text-xs font-semibold tabular-nums ${
                isLight ? "text-slate-600" : "text-white/85"
              }`}
            >
              Step {current.number} of 0{STEPS.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous step"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isLight
                    ? "border-slate-300 bg-white text-[#0266FC] hover:bg-slate-50 focus-visible:outline-[#0266FC]"
                    : "border-white/40 bg-[#0266FC] text-white hover:bg-white hover:text-[#0266FC] focus-visible:outline-white"
                }`}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next step"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isLight
                    ? "border-slate-300 bg-white text-[#0266FC] hover:bg-slate-50 focus-visible:outline-[#0266FC]"
                    : "border-white/40 bg-[#0266FC] text-white hover:bg-white hover:text-[#0266FC] focus-visible:outline-white"
                }`}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-column showcase: Left = 5 step selector, Right = iOS phone carousel */}
        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* Desktop step selector (clean rows) */}
          <div
            role="tablist"
            aria-label="How Campaignner works steps"
            className="order-2 lg:order-1 lg:col-span-5 space-y-2"
          >
            {STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              const StepIcon = step.Icon;
              return (
                <button
                  key={step.id}
                  id={`tab-${step.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`panel-${step.id}`}
                  onClick={() => goTo(index)}
                  className={`w-full rounded-2xl border px-5 py-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isLight
                      ? isActive
                        ? "border-[#0266FC] bg-[#0266FC] text-white focus-visible:outline-[#0266FC]"
                        : "border-slate-200 bg-white text-slate-900 hover:border-[#0266FC]/40 focus-visible:outline-[#0266FC]"
                      : isActive
                      ? "border-white bg-white text-[#0266FC] focus-visible:outline-white"
                      : "border-white/25 bg-[#0266FC] text-white hover:border-white/70 focus-visible:outline-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                          isLight
                            ? isActive
                              ? "bg-white/20 text-white"
                              : "bg-[#E3F2FD] text-[#0266FC]"
                            : isActive
                            ? "bg-[#E3F2FD] text-[#0266FC]"
                            : "bg-white/15 text-white"
                        }`}
                      >
                        <StepIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="truncate text-sm font-bold sm:text-base">
                        {step.label}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                        isLight
                          ? isActive
                            ? "text-white/90"
                            : "text-slate-400"
                          : isActive
                          ? "text-[#0266FC]/80"
                          : "text-white/75"
                      }`}
                    >
                      {step.number}
                    </span>
                  </div>

                  {isActive && (
                    <p
                      className={`mt-2.5 text-sm leading-relaxed ${
                        isLight ? "text-white/95" : "text-[#0266FC]/90"
                      }`}
                    >
                      {step.summary}
                    </p>
                  )}
                </button>
              );
            })}

            {/* Active screen detail card */}
            <div
              className={`mt-4 rounded-2xl border p-5 ${
                isLight
                  ? "border-slate-200 bg-white text-slate-700"
                  : "border-white/25 bg-white/10 text-white"
              }`}
            >
              <p
                className={`text-xs font-mono font-semibold tabular-nums ${
                  isLight ? "text-[#0266FC]" : "text-white/85"
                }`}
              >
                Screen {current.number} · {current.label}
              </p>
              <h3
                className={`mt-1.5 text-lg font-bold leading-snug ${
                  isLight ? "text-slate-900" : "text-white"
                }`}
              >
                {current.title}
              </h3>
              <p
                className={`mt-2 text-sm leading-relaxed ${
                  isLight ? "text-slate-600" : "text-white/90"
                }`}
              >
                {current.detail}
              </p>
              <ul
                className={`mt-3 space-y-1.5 text-xs ${
                  isLight ? "text-slate-600" : "text-white/85"
                }`}
              >
                {current.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        isLight ? "bg-[#0266FC]" : "bg-white"
                      }`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive iOS Phone Carousel Stage */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div
              id={`panel-${current.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${current.id}`}
              className="relative flex flex-col items-center justify-center py-2"
            >
              {/* Carousel track with side preview hints on md+ */}
              <div className="relative flex w-full items-center justify-center overflow-hidden py-4">
                {/* Ghosted Previous screen button on wide screens */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={`Previous screen: ${prevStep.label}`}
                  className="hidden xl:block absolute -left-24 top-1/2 -translate-y-1/2 scale-[0.72] opacity-35 transition-opacity hover:opacity-60 cursor-pointer focus-visible:opacity-75 focus-visible:outline-2 focus-visible:outline-white rounded-[48px]"
                >
                  <div className="pointer-events-none">
                    <IPhoneMockup darkStatusBar={prevStep.darkStatusBar}>
                      <prevStep.Screen />
                    </IPhoneMockup>
                  </div>
                </button>

                {/* Active swipeable iPhone mockup */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    drag={prefersReducedMotion ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={handleDragEnd}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0.9 }
                        : { opacity: 0.7, x: direction * 44, scale: 0.97 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0.4, x: direction * -44, scale: 0.97 }
                    }
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 cursor-grab active:cursor-grabbing touch-pan-y"
                  >
                    <IPhoneMockup darkStatusBar={current.darkStatusBar}>
                      <ActiveScreen />
                    </IPhoneMockup>
                  </motion.div>
                </AnimatePresence>

                {/* Ghosted Next screen button on wide screens */}
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={`Next screen: ${nextStep.label}`}
                  className="hidden xl:block absolute -right-24 top-1/2 -translate-y-1/2 scale-[0.72] opacity-35 transition-opacity hover:opacity-60 cursor-pointer focus-visible:opacity-75 focus-visible:outline-2 focus-visible:outline-white rounded-[48px]"
                >
                  <div className="pointer-events-none">
                    <IPhoneMockup darkStatusBar={nextStep.darkStatusBar}>
                      <nextStep.Screen />
                    </IPhoneMockup>
                  </div>
                </button>
              </div>

              {/* Carousel segment indicator & swipe hint */}
              <div className="mt-4 flex flex-col items-center gap-2.5">
                <div
                  className="flex items-center gap-2"
                  aria-label="Choose walkthrough screen"
                >
                  {STEPS.map((step, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => goTo(idx)}
                        aria-label={`Show step ${step.number}: ${step.label}`}
                        aria-current={isActive ? "step" : undefined}
                        className={`h-2 rounded-full transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          isLight
                            ? isActive
                              ? "w-8 bg-[#0266FC] focus-visible:outline-[#0266FC]"
                              : "w-2 bg-slate-300 hover:bg-slate-400 focus-visible:outline-[#0266FC]"
                            : isActive
                            ? "w-8 bg-white focus-visible:outline-white"
                            : "w-2 bg-white/40 hover:bg-white/70 focus-visible:outline-white"
                        }`}
                      />
                    );
                  })}
                </div>
                <p
                  className={`text-xs ${
                    isLight ? "text-slate-500" : "text-white/80"
                  }`}
                >
                  Swipe or use arrows to preview all 5 app screens
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
