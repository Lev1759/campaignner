"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  kind: "sparkle" | "bubble";
}

const PARTICLES: Particle[] = [
  { id: 1, x: -78, y: -54, size: 12, delay: 0.0, duration: 0.78, kind: "sparkle" },
  { id: 2, x: -46, y: -68, size: 10, delay: 0.05, duration: 0.72, kind: "bubble" },
  { id: 3, x: -10, y: -76, size: 14, delay: 0.02, duration: 0.85, kind: "sparkle" },
  { id: 4, x: 34, y: -70, size: 9, delay: 0.06, duration: 0.75, kind: "bubble" },
  { id: 5, x: 74, y: -50, size: 13, delay: 0.01, duration: 0.82, kind: "sparkle" },
  { id: 6, x: 88, y: -12, size: 11, delay: 0.04, duration: 0.76, kind: "bubble" },
  { id: 7, x: 76, y: 34, size: 11, delay: 0.07, duration: 0.74, kind: "sparkle" },
  { id: 8, x: 38, y: 54, size: 10, delay: 0.03, duration: 0.79, kind: "bubble" },
  { id: 9, x: -14, y: 58, size: 12, delay: 0.05, duration: 0.8, kind: "sparkle" },
  { id: 10, x: -58, y: 46, size: 9, delay: 0.02, duration: 0.73, kind: "bubble" },
  { id: 11, x: -86, y: 12, size: 10, delay: 0.06, duration: 0.77, kind: "bubble" },
  { id: 12, x: -64, y: -22, size: 8, delay: 0.08, duration: 0.68, kind: "sparkle" },
  { id: 13, x: 58, y: -28, size: 9, delay: 0.09, duration: 0.7, kind: "bubble" },
  { id: 14, x: 12, y: -52, size: 8, delay: 0.1, duration: 0.72, kind: "bubble" },
];

export function EndorsementCelebration({
  activeKey,
  variant = "onLight",
  onComplete,
}: {
  activeKey: number;
  variant?: "onLight" | "onDark";
  onComplete?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (activeKey <= 0 || !onComplete) return;
    const timer = window.setTimeout(onComplete, 1100);
    return () => window.clearTimeout(timer);
  }, [activeKey, onComplete]);

  if (activeKey <= 0 || prefersReducedMotion) return null;

  const sparkleColors =
    variant === "onDark"
      ? ["#FFFFFF", "#E0F2FE", "#BAE6FD"]
      : ["#0266FC", "#0EA5E9", "#38BDF8"];

  const bubbleStyles =
    variant === "onDark"
      ? "bg-white/85 border border-white"
      : "bg-[#38BDF8]/80 border border-[#0266FC]/60";

  return (
    <span
      key={activeKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-visible"
    >
      {/* Subtle expanding confirmation ring */}
      <motion.span
        initial={{ scale: 0.7, opacity: 0.65 }}
        animate={{ scale: 1.55, opacity: 0 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className={`absolute inset-0 rounded-3xl border-2 ${
          variant === "onDark" ? "border-white" : "border-[#0266FC]"
        }`}
      />

      {PARTICLES.map((p, index) => {
        if (p.kind === "sparkle") {
          const fill = sparkleColors[index % sparkleColors.length];
          return (
            <motion.svg
              key={p.id}
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill="none"
              initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0, 1.25, 0.2],
                opacity: [0, 1, 0],
                rotate: index % 2 === 0 ? 110 : -95,
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute"
            >
              <path
                d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
                fill={fill}
              />
            </motion.svg>
          );
        }

        return (
          <motion.span
            key={p.id}
            style={{ width: p.size, height: p.size }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{
              x: p.x,
              y: p.y - 10,
              scale: [0, 1.15, 0.35],
              opacity: [0, 0.95, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`absolute rounded-full ${bubbleStyles}`}
          />
        );
      })}
    </span>
  );
}
