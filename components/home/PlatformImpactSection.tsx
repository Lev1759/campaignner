"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import type { PlatformStatsDTO } from "@/types";

interface AnimatedNumberProps {
  value: number;
}

function AnimatedNumber({ value }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || prefersReduced || value <= 0) return;

    const duration = 900;
    const startTime = performance.now();
    let frameId = 0;

    function tick(now: number) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, prefersReduced, value]);

  const rendered = prefersReduced ? value : display;

  return (
    <span ref={ref} className="tabular-nums">
      {rendered.toLocaleString()}
    </span>
  );
}

export function PlatformImpactSection({ stats }: { stats: PlatformStatsDTO }) {
  const metrics = [
    {
      label: "Verified Candidates",
      value: stats.verifiedCandidates,
      detail: "Administratively reviewed public profiles",
    },
    {
      label: "Public Endorsements",
      value: stats.totalEndorsements,
      detail: "Active voluntary citizen endorsements",
    },
    {
      label: "Recorded Shares",
      value: stats.totalShares,
      detail: "Profile and manifesto shares initiated",
    },
    {
      label: "Recommendations",
      value: stats.totalRecommendations,
      detail: "Peer-to-peer referral introductions",
    },
  ];

  return (
    <section
      aria-labelledby="platform-impact-heading"
      className="bg-[#0266FC] border-b border-white/20"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-white/90">Platform Impact</p>
          <h2
            id="platform-impact-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance"
          >
            Live civic activity across Campaignner.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
            Every figure below is computed directly from verified database
            records—never estimated or fabricated.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.4,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="border-t-2 border-white pt-5 pb-2"
            >
              <p className="font-mono text-4xl font-bold tracking-tight text-white">
                <AnimatedNumber value={metric.value} />
              </p>
              <p className="mt-2 text-sm font-semibold text-white">
                {metric.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/85">
                {metric.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
