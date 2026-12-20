import { BadgeCheck } from "lucide-react";
import type { VerificationStatus } from "@/types";

export function VerificationBadge({
  verification,
  tone = "light",
}: {
  verification: VerificationStatus;
  tone?: "light" | "dark";
}) {
  if (verification !== "verified") {
    return null;
  }

  return (
    <span
      title="Administratively verified candidate record"
      className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
        tone === "dark" ? "text-white" : "text-[#0266FC]"
      }`}
    >
      <BadgeCheck
        className={`h-4 w-4 shrink-0 ${
          tone === "dark" ? "text-white" : "text-[#0266FC]"
        }`}
      />
      <span>Verified</span>
    </span>
  );
}
