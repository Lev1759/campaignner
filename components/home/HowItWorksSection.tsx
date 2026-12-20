"use client";

import { useState } from "react";
import type { StaticImageData } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { HomeIllustration } from "./HomeIllustration";
import { LANDING_ILLUSTRATIONS } from "./illustrations";

interface WalkthroughStep {
  id: string;
  number: string;
  label: string;
  title: string;
  summary: string;
  detail: string;
  image: StaticImageData;
  alt: string;
}

const STEPS: WalkthroughStep[] = [
  {
    id: "discover",
    number: "01",
    label: "Discover",
    title: "Find verified candidates in your constituency",
    summary:
      "Filter by party, state, position, or verification status to compare approved profiles side by side.",
    detail:
      "Every listed profile goes through administrative review so you can read authentic biographies, campaign priorities, and official manifestos.",
    image: LANDING_ILLUSTRATIONS.howDiscover,
    alt: "Nigeria outline map highlighted with location pins, profile cards, and magnifying glass",
  },
  {
    id: "endorse",
    number: "02",
    label: "Endorse",
    title: "Confirm your voluntary public support",
    summary:
      "Sign in securely, review the disclosure prompt, and record an endorsement for any candidate you back.",
    detail:
      "Endorsements are transparent expressions of support—not official ballots—and you retain full control to withdraw at any time.",
    image: LANDING_ILLUSTRATIONS.actionEndorse,
    alt: "Hand tapping a verification checkmark to confirm an endorsement",
  },
  {
    id: "share",
    number: "03",
    label: "Share & Recommend",
    title: "Amplify trusted profiles across your circle",
    summary:
      "Share through native device sheets, WhatsApp, X, Facebook, Telegram, QR codes, or your personal referral link.",
    detail:
      "Recipients explore freely and decide for themselves—no feeds, no comment threads, and no unsolicited messages.",
    image: LANDING_ILLUSTRATIONS.actionRecommend,
    alt: "Peers exchanging a referral link beside a privacy shield",
  },
];

export function HowItWorksSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="bg-[#0266FC] border-y border-white/20 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-white/90">How It Works</p>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance"
          >
            From discovery to trusted recommendation in three steps.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div
            role="tablist"
            aria-label="How Campaignner works steps"
            className="lg:col-span-5 space-y-3"
          >
            {STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={step.id}
                  id={`tab-${step.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`panel-${step.id}`}
                  onClick={() => setActiveIndex(index)}
                  className={`w-full rounded-3xl border p-5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? "border-white bg-white text-[#0266FC]"
                      : "border-white/35 bg-[#0266FC] text-white hover:border-white"
                  }`}
                >
                  <div className="flex items-baseline gap-3">
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums ${
                        isActive ? "text-[#0266FC]" : "text-white/85"
                      }`}
                    >
                      {step.number}
                    </span>
                    <span
                      className={`text-base font-bold ${
                        isActive ? "text-[#0266FC]" : "text-white"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isActive ? "text-[#0266FC]/90" : "text-white/90"
                    }`}
                  >
                    {step.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div
              id={`panel-${current.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${current.id}`}
              className="rounded-2xl border border-white/25 bg-[#0266FC] overflow-hidden"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ y: 8, opacity: 0.92 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0.92 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="p-6 sm:p-8 border-b border-white/20">
                    <HomeIllustration
                      src={current.image}
                      alt={current.alt}
                      aspectClassName="aspect-[16/10]"
                      className="mx-auto max-w-md"
                    />
                  </div>
                  <div className="p-6 sm:p-8 space-y-2">
                    <p className="text-xs font-mono font-semibold text-white/85 tabular-nums">
                      Step {current.number} · {current.label}
                    </p>
                    <h3 className="text-xl font-bold text-white">
                      {current.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-white/90">
                      {current.detail}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
