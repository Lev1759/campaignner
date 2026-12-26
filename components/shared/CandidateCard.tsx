"use client";

import { useState } from "react";
import Link from "next/link";
import type { PublicCandidateDTO } from "@/types";

export function CandidateCard({ candidate }: { candidate: PublicCandidateDTO }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = candidate.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const partyShort =
    candidate.party?.abbreviation || candidate.party?.name || "Independent";

  return (
    <article className="candidate-card-scale group relative flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-3 sm:gap-4 sm:p-4 text-slate-900 shadow-xs transition-all hover:border-[#0266FC]/40 hover:shadow-md">
      <Link
        href={`/candidates/${candidate.slug}`}
        className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-24 sm:w-24"
      >
        {candidate.image && !imgFailed ? (
          <img
            src={candidate.image}
            alt={`${candidate.fullName} portrait`}
            loading="eager"
            decoding="sync"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#E3F2FD] text-lg font-extrabold text-[#0266FC]">
            {initials || "CN"}
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/candidates/${candidate.slug}`}
            className="block truncate text-sm font-extrabold leading-snug text-slate-900 transition-colors hover:text-[#0266FC] sm:text-[15px]"
          >
            {candidate.fullName}
          </Link>

          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 sm:text-xs">
            {partyShort}
            <span aria-hidden="true" className="mx-1 text-slate-300">
              ·
            </span>
            {candidate.position}
            {typeof candidate.age === "number" && (
              <>
                <span aria-hidden="true" className="mx-1 text-slate-300">
                  ·
                </span>
                {candidate.age} yrs
              </>
            )}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[11px] text-slate-600 sm:text-xs">
            <strong className="font-mono font-bold text-[#0266FC] tabular-nums">
              {candidate.endorsementCount.toLocaleString()}
            </strong>{" "}
            {candidate.endorsementCount === 1 ? "endorsement" : "endorsements"}
          </p>

          <Link
            href={`/candidates/${candidate.slug}`}
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#0266FC] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0152CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266FC] sm:px-5 sm:py-2"
          >
            Endorse
          </Link>
        </div>
      </div>
    </article>
  );
}
