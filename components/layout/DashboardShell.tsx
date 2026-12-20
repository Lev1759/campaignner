"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useScrollDirection } from "@/lib/hooks/useScrollDirection";
import type { UserRole } from "@/types";

export interface SidebarNavItem {
  href: string;
  label: string;
}

interface DashboardShellProps {
  portalTitle: string;
  user: {
    name: string;
    email: string;
    role: UserRole;
  };
  navItems: SidebarNavItem[];
  isDevPreview?: boolean;
  children: React.ReactNode;
}

export function DashboardShell({
  portalTitle,
  user,
  navItems,
  isDevPreview = false,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollDirection, isAtTop } = useScrollDirection();
  const showMobileTopBar = isAtTop || scrollDirection === "up" || mobileOpen;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-slate-200 md:bg-white md:shrink-0">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <Link
            href="/"
            aria-label="Campaignner"
            className="flex items-center rounded-lg"
          >
            <img
              src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
              alt="Campaignner"
              className="h-9 w-9 rounded-lg object-contain shrink-0"
            />
          </Link>
        </div>

        <div className="px-5 py-4 border-b border-slate-100">
          <p className="text-xs font-semibold text-[#0266FC]">{portalTitle}</p>
          <p className="mt-1 text-sm font-medium text-[#0266FC] truncate">
            {user.name}
          </p>
          <p className="text-xs text-slate-500 truncate">{user.email}</p>
          {isDevPreview && (
            <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
              Temp Dev Preview Access
            </p>
          )}
        </div>

        <nav
          aria-label={portalTitle}
          className="flex-1 space-y-1 px-3 py-4 overflow-y-auto"
        >
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                item.href !== "/candidate/dashboard" &&
                item.href !== "/admin" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#E3F2FD] text-[#0266FC] font-semibold"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#0152CC]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-2">
          {user.role === "candidate" && portalTitle !== "Candidate Portal" && (
            <Link
              href="/candidate/dashboard"
              className="block rounded-lg px-3 py-2 text-xs font-medium text-[#0266FC] hover:bg-slate-50"
            >
              Switch to Candidate Portal
            </Link>
          )}
          {user.role === "admin" && portalTitle !== "Admin Console" && (
            <Link
              href="/admin"
              className="block rounded-lg px-3 py-2 text-xs font-medium text-[#0266FC] hover:bg-slate-50"
            >
              Switch to Admin Console
            </Link>
          )}
          <Link
            href="/candidates"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <span>Public Directory</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div
        className={`md:hidden sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none ${
          showMobileTopBar
            ? "translate-y-0"
            : "-translate-y-full pointer-events-none"
        }`}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Link
            href="/"
            aria-label="Campaignner"
            className="flex items-center gap-2 text-base font-bold text-[#0266FC]"
          >
            <img
              src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
              alt="Campaignner"
              className="h-8 w-8 rounded-lg object-contain shrink-0"
            />
            <span>{portalTitle}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-700"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <nav className="border-t border-slate-100 px-3 py-3 space-y-1 bg-white">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/candidates"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-[#0266FC] hover:bg-slate-50"
            >
              Public Candidate Directory
            </Link>
          </nav>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
