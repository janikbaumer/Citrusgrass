import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

const MINUTE_MS = 60_000;

// Must return the same value on back-to-back calls: React re-reads the
// snapshot to detect store changes, and a raw Date.now() differs every
// call, which made React re-render forever ("Maximum update depth
// exceeded"). Rounding down to the minute keeps it stable (at most one
// extra render if a minute boundary falls between two reads), and minute
// precision is plenty for relative times and "is this viewing upcoming".
function getSnapshot() {
  return Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;
}

function getServerSnapshot() {
  return 0;
}

// The sanctioned escape hatch for reading an impure/external value (the
// clock) from a component without tripping the render-purity lint rule
// that flags a direct `Date.now()` call in a component body - useSyncExternalStore's
// getSnapshot is explicitly meant for exactly this. Never re-renders on its
// own (subscribe is a no-op) - callers get "now as of this render", not a
// ticking clock.
export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
