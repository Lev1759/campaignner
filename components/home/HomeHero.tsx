"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { LANDING_ILLUSTRATIONS } from "./illustrations";

export function HomeHero() {
  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section className="relative overflow-hidden bg-[#0266FC] border-b border-white/20">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-0 sm:px-6 sm:pt-14 lg:px-8 lg:pt-10">
        <div className="relative flex flex-col lg:grid lg:grid-cols-12 lg:items-center">
          {/* Column 1: Copy & CTAs overlapping the left side of the illustration */}
          <motion.div
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 w-full max-w-xl space-y-6 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:max-w-none lg:pb-10 lg:pr-6 xl:pr-8"
          >
            <p className="text-sm font-semibold tracking-wide text-white/95">
              Endorse · Share · Recommend
            </p>

            <h1 className="text-[clamp(2.35rem,4.2vw,3.5rem)] font-extrabold tracking-tight text-white leading-[1.06] text-balance">
              Your Voice. Your Support. Your Choice.
            </h1>

            <p className="max-w-md text-base leading-relaxed text-white/95 sm:text-lg">
              Discover verified political candidates, declare voluntary public
              support, and share trusted profiles with your personal network.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("discover")}
                className="inline-flex items-center gap-2 rounded-3xl bg-white px-7 py-3.5 text-sm font-semibold text-[#0266FC] transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Candidates</span>
                <ArrowRight
                  className="h-4 w-4 text-[#0266FC]"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("how-it-works")}
                className="inline-flex items-center gap-1.5 rounded-3xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0266FC] transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>See How It Works</span>
                <ArrowDown
                  className="h-4 w-4 text-[#0266FC]"
                  aria-hidden="true"
                />
              </button>
            </div>
          </motion.div>

          {/* Column 2: Playful Diversity Illustration sharing column 6 on lg+ for clean overlap */}
          <div className="relative z-10 -mt-3 w-full sm:-mt-5 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:mt-0 lg:self-end">
            <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#0266FC]">
              <img
                src={LANDING_ILLUSTRATIONS.heroCivic.src}
                alt="Playful illustration of diverse Nigerian citizens across all regions and generations, including Gen Z, elders, and persons with disabilities, happily interacting with mobile phones and sharing endorsements"
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover object-bottom"
              />
              {/* Soft edge feathers so the overlapping left edge and outer sides blend seamlessly into #0266FC */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-24 lg:bg-gradient-to-r lg:from-[#0266FC] lg:via-[#0266FC]/65 lg:to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-8 lg:bg-gradient-to-l lg:from-[#0266FC] lg:to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#0266FC] to-transparent"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
