"use client";

import { motion } from "framer-motion";
import { HomeIllustration } from "./HomeIllustration";
import { LANDING_ILLUSTRATIONS } from "./illustrations";

const CORE_ACTIONS = [
  {
    number: "01",
    title: "Endorse",
    description:
      "Declare voluntary public support for an approved candidate with one clear, reversible confirmation.",
    image: LANDING_ILLUSTRATIONS.actionEndorse,
    alt: "Hand confirming a white verification checkmark on a candidate profile card",
  },
  {
    number: "02",
    title: "Share",
    description:
      "Send verified profiles and official manifestos directly to WhatsApp, X, Facebook, or Telegram.",
    image: LANDING_ILLUSTRATIONS.actionShare,
    alt: "White megaphone sending curved arcs and paper planes to connected smartphones",
  },
  {
    number: "03",
    title: "Recommend",
    description:
      "Introduce candidates to peers with a personal link while keeping everyone's choice strictly private.",
    image: LANDING_ILLUSTRATIONS.actionRecommend,
    alt: "Two peers exchanging a referral link protected by a white privacy shield",
  },
];

export function CoreActionsSection() {
  return (
    <section
      aria-labelledby="core-actions-heading"
      className="bg-[#0266FC] border-b border-white/20"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-white/90">
            Three Core Actions
          </p>
          <h2
            id="core-actions-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance"
          >
            Built for clear, voluntary civic participation.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {CORE_ACTIONS.map((action, index) => (
            <motion.article
              key={action.title}
              initial={{ y: 14 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.4,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col rounded-2xl border border-white/25 bg-[#0266FC] overflow-hidden"
            >
              <div className="p-4 border-b border-white/20">
                <HomeIllustration
                  src={action.image}
                  alt={action.alt}
                  aspectClassName="aspect-[4/3]"
                />
              </div>

              <div className="p-6 space-y-2.5 flex-1">
                <p className="text-xs font-mono font-semibold text-white/85 tabular-nums">
                  {action.number}
                </p>
                <h3 className="text-xl font-bold text-white">{action.title}</h3>
                <p className="text-sm leading-relaxed text-white/90">
                  {action.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
