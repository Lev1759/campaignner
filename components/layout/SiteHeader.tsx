"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useScrollDirection } from "@/lib/hooks/useScrollDirection";
import type { UserRole } from "@/types";

interface SiteHeaderProps {
  /** Kept for compatibility with existing public page layouts. */
  user?: {
    name: string;
    role: UserRole;
  } | null;
}

export function SiteHeader({}: SiteHeaderProps) {
  const pathname = usePathname();
  const { scrollDirection, isAtTop } = useScrollDirection();
  const isHome = pathname === "/";
  const ctaHref = isHome ? "#discover" : "/candidates";
  const showTopBar = isAtTop || scrollDirection === "up";

  function handleCtaClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!isHome) return;
    const target = document.getElementById("discover");
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b border-white/25 bg-[#0266FC]/95 backdrop-blur-sm transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none ${
        showTopBar ? "translate-y-0" : "-translate-y-full pointer-events-none"
      }`}
    >
      <div className="mx-auto flex h-16 md:h-20 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="Campaignner"
          className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-xl"
        >
          <img
            src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
            alt="Campaignner"
            className="h-11 w-11 lg:h-12 lg:w-12 rounded-xl object-contain shrink-0"
          />
        </Link>

        <Link
          href={ctaHref}
          onClick={handleCtaClick}
          className="inline-flex items-center gap-2 rounded-3xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0266FC] transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
        >
          <span>Endorse Now</span>
          <ArrowRight className="h-4 w-4 text-[#0266FC]" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
