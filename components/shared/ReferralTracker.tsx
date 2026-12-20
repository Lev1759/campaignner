"use client";

import { useEffect } from "react";

export function ReferralTracker({
  referralCode,
  candidateId,
  destination,
}: {
  referralCode?: string;
  candidateId?: string;
  destination: string;
}) {
  useEffect(() => {
    if (!referralCode || referralCode.trim().length < 3) return;
    fetch("/api/referrals/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        referralCode: referralCode.trim().toUpperCase(),
        candidateId,
        destination,
      }),
    }).catch(() => {
      // Non-fatal
    });
  }, [referralCode, candidateId, destination]);

  return null;
}
