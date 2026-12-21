"use client";

import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";

// Official INEC 2027 General Election Timetable (WAT = UTC+1)
const PRESIDENTIAL_ELECTION_ISO = "2027-01-16T08:30:00+01:00";
const PRESIDENTIAL_DATE_LABEL = "Saturday, January 16, 2027 · 8:30 AM WAT";
const GOVERNORSHIP_DATE_LABEL = "Saturday, February 6, 2027";

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

function computeCountdown(targetMs: number, nowMs: number): CountdownParts {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, reached: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

interface ElectionCountdownProps {
  variant?: "onBlue" | "onLight";
  className?: string;
}

export function ElectionCountdown({
  variant = "onLight",
  className = "",
}: ElectionCountdownProps) {
  const targetMs = new Date(PRESIDENTIAL_ELECTION_ISO).getTime();
  const [parts, setParts] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => {
      setParts(computeCountdown(targetMs, Date.now()));
    };

    const initFrame = window.requestAnimationFrame(update);
    const interval = window.setInterval(update, 1000);

    return () => {
      window.cancelAnimationFrame(initFrame);
      window.clearInterval(interval);
    };
  }, [targetMs]);

  const isBlue = variant === "onBlue";

  const units = [
    {
      label: "Days",
      value: parts ? String(parts.days) : "--",
    },
    {
      label: "Hours",
      value: parts ? pad2(parts.hours) : "--",
    },
    {
      label: "Minutes",
      value: parts ? pad2(parts.minutes) : "--",
    },
    {
      label: "Seconds",
      value: parts ? pad2(parts.seconds) : "--",
    },
  ];

  return (
    <section
      aria-labelledby="election-countdown-heading"
      className={`${
        isBlue
          ? "border-t border-white/25 pt-12"
          : "rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
      } ${className}`}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-xl">
          <p
            className={`inline-flex items-center gap-2 text-xs font-semibold tracking-wide ${
              isBlue ? "text-white/90" : "text-[#0266FC]"
            }`}
          >
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            <span>2027 Nigeria General Elections</span>
          </p>
          <h3
            id="election-countdown-heading"
            className={`text-2xl font-extrabold tracking-tight sm:text-3xl text-balance ${
              isBlue ? "text-white" : "text-[#0266FC]"
            }`}
          >
            {parts?.reached
              ? "2027 Election Day has arrived."
              : "Countdown to Presidential & National Assembly Polls"}
          </h3>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isBlue ? "text-white/85" : "text-slate-600"
            }`}
          >
            <span>{PRESIDENTIAL_DATE_LABEL}</span>
            <span aria-hidden="true" className="mx-2 opacity-60">
              ·
            </span>
            <span>Governorship &amp; State Assembly: {GOVERNORSHIP_DATE_LABEL}</span>
          </p>
        </div>

        <div
          role="timer"
          aria-live="off"
          aria-label="Time remaining until the 2027 Nigerian Presidential and National Assembly elections"
          className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:min-w-[420px]"
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className={`rounded-xl px-2.5 py-3.5 text-center sm:px-4 sm:py-4 ${
                isBlue
                  ? "border border-white/30 bg-white/10"
                  : "border border-slate-200 bg-slate-50"
              }`}
            >
              <p
                className={`font-mono text-2xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                  isBlue ? "text-white" : "text-[#0266FC]"
                }`}
              >
                {unit.value}
              </p>
              <p
                className={`mt-1 text-[11px] font-medium sm:text-xs ${
                  isBlue ? "text-white/85" : "text-slate-600"
                }`}
              >
                {unit.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <p
        className={`mt-4 text-[11px] leading-relaxed ${
          isBlue ? "text-white/75" : "text-slate-500"
        }`}
      >
        Dates follow the INEC 2027 general election timetable. Endorsements on
        Campaignner express voluntary civic support and do not replace official
        voting.
      </p>
    </section>
  );
}
