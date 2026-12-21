"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, UserRound, Users } from "lucide-react";
import { useScrollDirection } from "@/lib/hooks/useScrollDirection";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Home",
    icon: Home,
    isActive: (pathname: string) => pathname === "/",
  },
  {
    href: "/candidates",
    label: "Candidates",
    icon: Users,
    isActive: (pathname: string) =>
      pathname === "/candidates" || pathname.startsWith("/candidates/"),
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: BarChart3,
    isActive: (pathname: string) =>
      pathname === "/analytics" || pathname.startsWith("/analytics/"),
  },
  {
    href: "/dashboard",
    label: "You",
    icon: UserRound,
    isActive: (pathname: string) =>
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/sign-in") ||
      pathname.startsWith("/candidate/"),
  },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();
  const { scrollDirection, isAtTop } = useScrollDirection();

  // Keep admin console uncluttered by public mobile tab navigation
  if (pathname.startsWith("/admin")) {
    return null;
  }

  // Only fix & show the bottom navigation bar while scrolling down past the top
  const isVisible = !isAtTop && scrollDirection === "down";

  return (
    <nav
      aria-label="Mobile navigation"
      aria-hidden={!isVisible}
      className={`md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none ${
        isVisible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
    >
      <div className="grid h-16 grid-cols-4 items-stretch">
        {NAV_ITEMS.map(({ href, label, icon: Icon, isActive }) => {
          const active = isActive(pathname);
          return (
            <Link
              key={href}
              href={href}
              tabIndex={isVisible ? 0 : -1}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0266FC] ${
                active
                  ? "text-[#0266FC]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 h-0.5 w-8 rounded-full transition-opacity duration-200 ${
                  active ? "bg-[#0266FC] opacity-100" : "opacity-0"
                }`}
              />
              <Icon
                className="h-5 w-5"
                strokeWidth={active ? 2.4 : 1.9}
                aria-hidden="true"
              />
              <span
                className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${
                  active ? "font-semibold" : "font-medium"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
