"use client";

import { useMemo, useSyncExternalStore } from "react";

// A tab left open overnight picks up the new date when it is looked at again.
function onReturn(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

/** Midnight today in the reader's own time zone. Null in the prerendered HTML. */
export function useToday() {
  const key = useSyncExternalStore(
    onReturn,
    () => new Date().toDateString(),
    () => null,
  );
  return useMemo(() => (key ? new Date(key) : null), [key]);
}
