"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showSpinner, setShowSpinner] = useState(false);

  const prevRouteRef = useRef(routeKey);
  const advanceTimerRef = useRef<number | null>(null);
  const spinnerTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const loadingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearInterval(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (spinnerTimerRef.current !== null) {
      window.clearTimeout(spinnerTimerRef.current);
      spinnerTimerRef.current = null;
    }
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finishLoading = useCallback(() => {
    if (!loadingRef.current) return;
    loadingRef.current = false;
    clearTimers();
    setProgress(1);
    setShowSpinner(false);
    finishTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
      finishTimerRef.current = null;
    }, 220);
  }, [clearTimers]);

  const startLoading = useCallback(() => {
    clearTimers();
    loadingRef.current = true;
    setVisible(true);
    setProgress(0.18);
    setShowSpinner(false);

    advanceTimerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 0.88) return prev;
        const step = prev < 0.5 ? 0.08 : prev < 0.75 ? 0.04 : 0.015;
        return Math.min(0.88, prev + step);
      });
    }, 180);

    spinnerTimerRef.current = window.setTimeout(() => {
      if (loadingRef.current) {
        setShowSpinner(true);
      }
    }, 450);

    safetyTimerRef.current = window.setTimeout(() => {
      finishLoading();
    }, 10000);
  }, [clearTimers, finishLoading]);

  useEffect(() => {
    if (prevRouteRef.current !== routeKey) {
      prevRouteRef.current = routeKey;
      const frame = window.requestAnimationFrame(() => {
        finishLoading();
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [routeKey, finishLoading]);

  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;

      const hrefAttr = anchor.getAttribute("href");
      if (!hrefAttr || hrefAttr.startsWith("#")) return;
      if (
        hrefAttr.startsWith("mailto:") ||
        hrefAttr.startsWith("tel:") ||
        hrefAttr.startsWith("javascript:")
      ) {
        return;
      }
      if (anchor.hasAttribute("download")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;

      const currentUrl = new URL(window.location.href);
      if (
        nextUrl.pathname === currentUrl.pathname &&
        nextUrl.search === currentUrl.search
      ) {
        return;
      }

      startLoading();
    }

    function handlePopState() {
      startLoading();
    }

    function handleCustomRefresh() {
      startLoading();
      window.setTimeout(() => {
        finishLoading();
      }, 650);
    }

    document.addEventListener("click", handleDocumentClick, true);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("campaignner:refresh", handleCustomRefresh);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("campaignner:refresh", handleCustomRefresh);
      clearTimers();
    };
  }, [startLoading, finishLoading, clearTimers]);

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] transition-opacity duration-200 motion-reduce:transition-none ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          className="h-full w-full origin-left bg-gradient-to-r from-[#38BDF8] via-white to-[#38BDF8] shadow-[0_0_8px_rgba(2,102,252,0.55)] transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {showSpinner && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-[#0266FC] shadow-md backdrop-blur-sm">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Loading</span>
          </div>
        </div>
      )}
    </>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
