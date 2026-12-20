"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollDirectionState {
  scrollDirection: "up" | "down";
  isAtTop: boolean;
}

const TOP_THRESHOLD = 48;
const DIRECTION_DELTA = 8;

/**
 * Tracks vertical scroll direction with rAF throttling and delta hysteresis
 * so sticky headers and mobile bottom navigation bars animate cleanly without flicker.
 */
export function useScrollDirection(): ScrollDirectionState {
  const [state, setState] = useState<ScrollDirectionState>({
    scrollDirection: "up",
    isAtTop: true,
  });
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastScrollY.current = Math.max(0, window.scrollY);

    function update() {
      const currentY = Math.max(0, window.scrollY);
      const isAtTop = currentY < TOP_THRESHOLD;
      const diff = currentY - lastScrollY.current;

      setState((prev) => {
        if (isAtTop) {
          if (prev.isAtTop && prev.scrollDirection === "up") return prev;
          return { scrollDirection: "up", isAtTop: true };
        }

        if (Math.abs(diff) < DIRECTION_DELTA) {
          if (prev.isAtTop === isAtTop) return prev;
          return { ...prev, isAtTop };
        }

        const nextDirection: "up" | "down" = diff > 0 ? "down" : "up";
        if (prev.scrollDirection === nextDirection && prev.isAtTop === isAtTop) {
          return prev;
        }
        return { scrollDirection: nextDirection, isAtTop: false };
      });

      if (Math.abs(diff) >= DIRECTION_DELTA || isAtTop) {
        lastScrollY.current = currentY;
      }
      ticking.current = false;
    }

    function onScroll() {
      if (!ticking.current) {
        ticking.current = true;
        window.requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return state;
}
