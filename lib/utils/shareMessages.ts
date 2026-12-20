import type { PublicCandidateDTO } from "@/types";

function getFirstName(fullName?: string | null): string | null {
  if (!fullName) return null;
  const cleaned = fullName.trim().split(/\s+/)[0] ?? "";
  if (!cleaned || cleaned.length > 30) return null;
  return cleaned;
}

export function getCandidateLocationLabel(
  candidate: Pick<PublicCandidateDTO, "position" | "state">
): string {
  const pos = (candidate.position || "").toLowerCase();
  const state = (candidate.state || "").trim();
  if (
    pos.includes("president") ||
    !state ||
    ["nigeria", "federal", "national", "all states"].includes(
      state.toLowerCase()
    )
  ) {
    return "Nigeria";
  }
  return state;
}

export function buildPersonalizedRecommendText(
  candidate: Pick<
    PublicCandidateDTO,
    "fullName" | "position" | "state" | "party"
  >,
  options?: {
    sharerName?: string | null;
    contentTitle?: string | null;
  }
): string {
  const partyLabel = candidate.party?.abbreviation || "Independent";
  const locationLabel = getCandidateLocationLabel(candidate);
  const firstName = getFirstName(options?.sharerName);

  if (options?.contentTitle) {
    return `Check out "${options.contentTitle}" from ${candidate.fullName} (${partyLabel}) for ${candidate.position}. Take a look and join the campaign for ${locationLabel} on Campaignner.`;
  }

  if (firstName) {
    return `It's ${firstName} — join me in getting behind ${candidate.fullName} (${partyLabel}) for ${candidate.position}. Real momentum starts with our voices. Explore the manifesto, add your support, and invite a friend to join the campaign for ${locationLabel} on Campaignner.`;
  }

  return `Join me in getting behind ${candidate.fullName} (${partyLabel}) for ${candidate.position}. Real momentum starts with our voices. Explore the manifesto, add your support, and invite a friend to join the campaign for ${locationLabel} on Campaignner.`;
}

export function buildPublicEndorsementSentence(
  candidate: Pick<
    PublicCandidateDTO,
    "fullName" | "position" | "state" | "party"
  >
): string {
  const partyLabel = candidate.party?.abbreviation || "Independent";
  const locationLabel = getCandidateLocationLabel(candidate);
  return `I just publicly endorsed ${candidate.fullName} (${partyLabel}) for ${candidate.position} on Campaignner — join me, explore the vision, and let your voice count for a better ${locationLabel}.`;
}

export function buildCandidateShareText(
  candidate: Pick<
    PublicCandidateDTO,
    "fullName" | "position" | "state" | "party"
  >,
  contentTitle?: string | null
): string {
  const partyLabel = candidate.party?.abbreviation || "Independent";
  const locationLabel = getCandidateLocationLabel(candidate);
  if (contentTitle) {
    return `${contentTitle} — ${candidate.fullName} (${partyLabel}, ${candidate.position} · ${locationLabel}) on Campaignner.`;
  }
  return `Explore ${candidate.fullName} (${partyLabel}, ${candidate.position} · ${locationLabel}) on Campaignner and decide who deserves your support.`;
}

export function buildPlatformInviteText(sharerName?: string | null): string {
  const firstName = getFirstName(sharerName);
  if (firstName) {
    return `It's ${firstName} — I'm backing candidates and rallying support on Campaignner, and I'd love for you to join me. Explore candidate manifestos, add your voice, and help power a stronger campaign for Nigeria's future.`;
  }
  return "Join me on Campaignner to explore candidate manifestos, add your public endorsement, and rally friends to power a stronger campaign for Nigeria's future.";
}
