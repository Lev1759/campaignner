"use client";

import { useState } from "react";
import type { StaticImageData } from "next/image";
import { ShieldCheck } from "lucide-react";

interface HomeIllustrationProps {
  src: string | StaticImageData;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

export function HomeIllustration({
  src,
  alt,
  className = "",
  aspectClassName = "aspect-[4/3]",
}: HomeIllustrationProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = typeof src === "string" ? src : src.src;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex ${aspectClassName} w-full flex-col items-center justify-center rounded-2xl border border-white/25 bg-[#0266FC] p-6 text-center text-white ${className}`}
      >
        <ShieldCheck className="h-10 w-10 mb-3 text-white" aria-hidden="true" />
        <p className="max-w-xs text-xs font-medium text-white/90">{alt}</p>
      </div>
    );
  }

  return (
    <div
      className={`relative ${aspectClassName} w-full overflow-hidden rounded-2xl bg-[#0266FC] ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        loading="eager"
        decoding="sync"
        onError={() => setFailed(true)}
        className="block h-full w-full object-contain"
      />
    </div>
  );
}
