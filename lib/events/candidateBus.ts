import { EventEmitter } from "events";

export type CandidateUpdateReason =
  | "created"
  | "updated"
  | "deleted"
  | "endorsement"
  | "share"
  | "party_updated";

export interface CandidateUpdateEvent {
  candidateId?: string;
  partyId?: string;
  reason: CandidateUpdateReason;
  updatedAt: string;
}

declare global {
  var __candidateEmitter: EventEmitter | undefined;
}

function getEmitter(): EventEmitter {
  if (!global.__candidateEmitter) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(200);
    global.__candidateEmitter = emitter;
  }
  return global.__candidateEmitter;
}

const EVENT_NAME = "candidate:updated";

export function emitCandidateUpdate(
  event: Omit<CandidateUpdateEvent, "updatedAt">
) {
  getEmitter().emit(EVENT_NAME, {
    ...event,
    updatedAt: new Date().toISOString(),
  } satisfies CandidateUpdateEvent);
}

export function subscribeCandidateUpdate(
  listener: (event: CandidateUpdateEvent) => void
): () => void {
  const emitter = getEmitter();
  emitter.on(EVENT_NAME, listener);
  return () => {
    emitter.off(EVENT_NAME, listener);
  };
}
