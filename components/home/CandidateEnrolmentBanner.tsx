"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeIllustration } from "./HomeIllustration";
import { LANDING_ILLUSTRATIONS } from "./illustrations";

export function CandidateEnrolmentBanner() {
  return (
    <section
      aria-labelledby="candidate-enrolment-heading"
      className="bg-[#0266FC]"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-sm font-semibold text-white/90">
              For Political Candidates &amp; Parties
            </p>
            <h2
              id="candidate-enrolment-heading"
              className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance leading-[1.12]"
            >
              Present a verified profile citizens can trust and share.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-white/95">
              Submit your credentials for administrative review to publish your
              biography, campaign manifesto, and official updates with
              privacy-first endorsement insights.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/candidate-enrolment"
                className="inline-flex items-center gap-2 rounded-3xl bg-white px-7 py-3.5 text-sm font-semibold text-[#0266FC] transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
              >
                <span>Apply for Verification</span>
                <ArrowRight
                  className="h-4 w-4 text-[#0266FC]"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
              >
                <span>Read verification standards</span>
                <ArrowRight className="h-4 w-4 text-white" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HomeIllustration
              src={LANDING_ILLUSTRATIONS.candidateEnrolment}
              alt="Nigerian civic leader standing beside a verified digital credential document and shield"
              aspectClassName="aspect-[4/3]"
              className="mx-auto max-w-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
