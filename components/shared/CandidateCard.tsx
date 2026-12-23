"use client";

import { useState } from "react";
import Link from "next/link";
import { ThumbsUp } from "lucide-react";
import { CandidateEditMenu } from "@/components/shared/CandidateEditMenu";
import type { PublicCandidateDTO } from "@/types";

export function CandidateCard({ candidate }: { candidate: PublicCandidateDTO }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = candidate.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const isUnverified = candidate.verification !== "verified";
  const requestEditHref = `/contact?subject=${encodeURIComponent(
    `Edit Request: ${candidate.fullName} (${candidate.party?.abbreviation || "Independent"})`
  )}&candidate=${encodeURIComponent(candidate.fullName)}`;

  const partyLabel = candidate.party
    ? candidate.party.abbreviation
      ? `${candidate.party.name} (${candidate.party.abbreviation})`
      : candidate.party.name
    : "Independent";

  return (
    <article className="candidate-card-scale group relative flex flex-col justify-between rounded-2xl border border-white/30 bg-[#0266FC] text-white transition-colors hover:border-white/70">
      <div>
        {isUnverified && (
          <CandidateEditMenu
            candidateName={candidate.fullName}
            requestEditHref={requestEditHref}
          />
        )}

        <Link
          href={`/candidates/${candidate.slug}`}
          className="relative z-0 block w-full overflow-hidden rounded-t-2xl bg-white/10"
        >
          {candidate.image && !imgFailed ? (
            <img
              src={candidate.image}
              alt={`${candidate.fullName} portrait`}
              loading="eager"
              decoding="sync"
              onError={() => setImgFailed(true)}
              className="h-72 w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-72 w-full items-center justify-center bg-white text-3xl font-extrabold text-[#0266FC]">
              {initials || "CN"}
            </div>
          )}
        </Link>

        <div className="flex flex-col gap-1.5 p-5 pb-0">
          <Link
            href={`/candidates/${candidate.slug}`}
            className="text-lg font-extrabold leading-snug text-white transition-opacity hover:opacity-85"
          >
            {candidate.fullName}
          </Link>

          <p className="text-xs font-semibold text-white/90">{partyLabel}</p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-white/90">
            {candidate.age ? (
              <>
                <span className="font-mono tabular-nums">
                  Age {candidate.age}
                </span>
                <span aria-hidden="true" className="text-white/60">
                  ·
                </span>
              </>
            ) : null}
            <span className="font-medium text-white">{candidate.position}</span>
          </div>

          <p className="pt-1 text-xs text-white/90">
            <strong className="font-mono text-sm font-bold text-white tabular-nums">
              {candidate.endorsementCount.toLocaleString()}
            </strong>{" "}
            {candidate.endorsementCount === 1 ? "endorsement" : "endorsements"}
          </p>
        </div>
      </div>

      <div className="p-5 pt-4">
        <Link
          href={`/candidates/${candidate.slug}`}
          className="flex w-full items-center justify-center gap-2 rounded-3xl bg-white px-7 py-4 text-sm font-bold text-[#0266FC] shadow-sm transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ThumbsUp className="h-4 w-4 text-[#0266FC]" aria-hidden="true" />
          Endorse
        </Link>
      </div>
    </article>
  );
}
