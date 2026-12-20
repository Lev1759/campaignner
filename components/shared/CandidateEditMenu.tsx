"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pencil, PencilLine } from "lucide-react";

export interface CandidateEditMenuItem {
  label: string;
  href: string;
}

interface CandidateEditMenuProps {
  candidateName: string;
  requestEditHref: string;
  variant?: "floating" | "inline";
  buttonLabel?: string;
  menuItems?: CandidateEditMenuItem[];
}

export function CandidateEditMenu({
  candidateName,
  requestEditHref,
  variant = "floating",
  buttonLabel,
  menuItems,
}: CandidateEditMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const items: CandidateEditMenuItem[] =
    menuItems && menuItems.length > 0
      ? menuItems
      : [{ label: "Request Edit", href: requestEditHref }];

  const isInline = variant === "inline";

  return (
    <div
      ref={containerRef}
      className={
        isInline
          ? `relative shrink-0 ${open ? "z-40" : "z-10"}`
          : `absolute right-3 top-3 ${open ? "z-40" : "z-30"}`
      }
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={`Edit options for ${candidateName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className={
          isInline
            ? "pointer-events-auto relative inline-flex items-center gap-1.5 rounded-3xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0266FC] shadow-xs transition-colors hover:bg-[#0266FC]/5 hover:border-[#0266FC]/40 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266FC] cursor-pointer"
            : "pointer-events-auto relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0266FC] shadow-md transition-colors hover:bg-white/90 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
        }
      >
        <Pencil
          className={
            isInline
              ? "pointer-events-none h-3.5 w-3.5 text-[#0266FC]"
              : "pointer-events-none h-4 w-4 text-[#0266FC]"
          }
          aria-hidden="true"
        />
        {isInline && buttonLabel ? (
          <span className="pointer-events-none">{buttonLabel}</span>
        ) : null}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={`Edit menu for ${candidateName}`}
          className="pointer-events-auto absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-[#0266FC]/15 bg-white p-1.5 shadow-xl"
        >
          {items.map((item) => (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              role="menuitem"
              onClick={() => {
                window.setTimeout(() => setOpen(false), 50);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#0266FC] transition-colors hover:bg-[#0266FC]/10 focus-visible:outline-2 focus-visible:outline-[#0266FC]"
            >
              <PencilLine
                className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#0266FC]"
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
