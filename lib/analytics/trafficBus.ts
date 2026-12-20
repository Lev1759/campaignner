import { EventEmitter } from "events";

export interface LiveTrafficPulse {
  id: string;
  path: string;
  referrerHost: string;
  deviceType: "desktop" | "mobile" | "tablet";
  browser: string;
  country?: string | null;
  createdAt: string;
}

declare global {
  var __trafficEmitter: EventEmitter | undefined;
}

function getEmitter(): EventEmitter {
  if (!global.__trafficEmitter) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(100);
    global.__trafficEmitter = emitter;
  }
  return global.__trafficEmitter;
}

const EVENT_NAME = "traffic:event";

export function emitTrafficPulse(event: LiveTrafficPulse) {
  getEmitter().emit(EVENT_NAME, event);
}

export function subscribeTrafficPulse(
  listener: (event: LiveTrafficPulse) => void
): () => void {
  const emitter = getEmitter();
  emitter.on(EVENT_NAME, listener);
  return () => {
    emitter.off(EVENT_NAME, listener);
  };
}
