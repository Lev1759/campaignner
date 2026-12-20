"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, Loader2 } from "lucide-react";

const PULL_THRESHOLD = 68;
const MAX_PULL = 112;
const DAMPING = 0.48;

function isInsideBlockedElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (
    target.closest(
      '[role="dialog"], input, textarea, select, [contenteditable="true"], [data-no-ptr]'
    )
  ) {
    return true;
  }

  let el: Element | null = target;
  while (el && el !== document.body) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight &&
      el.scrollTop > 0
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function PullToRefresh() {
  const router = useRouter();
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const startYRef = useRef<number | null>(null);
  const startXRef = useRef<number | null>(null);
  const pullingRef = useRef(false);
  const thresholdReachedRef = useRef(false);
  const refreshingRef = useRef(false);
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    refreshingRef.current = refreshing;
  }, [refreshing]);

  useEffect(() => {
    function resetPull() {
      startYRef.current = null;
      startXRef.current = null;
      pullingRef.current = false;
      thresholdReachedRef.current = false;
      if (!refreshingRef.current) {
        setPullDistance(0);
      }
    }

    function onTouchStart(event: TouchEvent) {
      if (refreshingRef.current) return;
      if (event.touches.length !== 1) return;
      if (window.scrollY > 0) return;
      if (isInsideBlockedElement(event.target)) return;

      startYRef.current = event.touches[0].clientY;
      startXRef.current = event.touches[0].clientX;
      pullingRef.current = false;
      thresholdReachedRef.current = false;
    }

    function onTouchMove(event: TouchEvent) {
      if (refreshingRef.current) return;
      if (startYRef.current === null || startXRef.current === null) return;
      if (event.touches.length !== 1) {
        resetPull();
        return;
      }

      const deltaY = event.touches[0].clientY - startYRef.current;
      const deltaX = event.touches[0].clientX - startXRef.current;

      if (!pullingRef.current) {
        if (window.scrollY > 0 || deltaY < 0) {
          resetPull();
          return;
        }
        if (deltaY > 10 && deltaY > Math.abs(deltaX) * 1.4) {
          pullingRef.current = true;
        } else if (Math.abs(deltaX) > 12) {
          resetPull();
          return;
        } else {
          return;
        }
      }

      if (deltaY <= 0) {
        setPullDistance(0);
        return;
      }

      const damped = Math.min(MAX_PULL, deltaY * DAMPING);
      setPullDistance(damped);

      const crossed = damped >= PULL_THRESHOLD;
      if (crossed && !thresholdReachedRef.current) {
        thresholdReachedRef.current = true;
        try {
          navigator.vibrate?.(12);
        } catch {
          // Vibration not supported
        }
      } else if (!crossed && thresholdReachedRef.current) {
        thresholdReachedRef.current = false;
      }
    }

    function onTouchEnd() {
      if (!pullingRef.current) {
        resetPull();
        return;
      }

      if (thresholdReachedRef.current && !refreshingRef.current) {
        refreshingRef.current = true;
        setRefreshing(true);
        setPullDistance(56);
        router.refresh();
        window.dispatchEvent(new CustomEvent("campaignner:refresh"));

        if (refreshTimerRef.current !== null) {
          window.clearTimeout(refreshTimerRef.current);
        }
        refreshTimerRef.current = window.setTimeout(() => {
          refreshingRef.current = false;
          setRefreshing(false);
          setPullDistance(0);
          refreshTimerRef.current = null;
        }, 700);
      } else {
        setPullDistance(0);
      }

      startYRef.current = null;
      startXRef.current = null;
      pullingRef.current = false;
      thresholdReachedRef.current = false;
    }

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, [router]);

  const progress = Math.min(1, pullDistance / PULL_THRESHOLD);
  const visible = pullDistance > 4 || refreshing;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center"
    >
      <div
        className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0266FC] shadow-md transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none"
        style={{
          transform: `translate3d(0, ${visible ? Math.min(pullDistance, 76) - 16 : -56}px, 0) scale(${
            refreshing ? 1 : 0.78 + progress * 0.22
          })`,
          opacity: visible ? Math.max(0.25, progress) : 0,
        }}
      >
        {refreshing ? (
          <Loader2
            className="h-5 w-5 animate-spin text-[#0266FC]"
            aria-label="Refreshing page"
          />
        ) : (
          <ArrowDown
            className="h-5 w-5 transition-transform duration-150 ease-out"
            style={{
              transform: `rotate(${progress >= 1 ? 180 : progress * 140}deg)`,
            }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
