import { useSyncExternalStore } from "react";

/** Where the writing tools sit on wide screens. On phones they are always at the bottom. */
export const DOCKS = ["top", "bottom", "left", "right"] as const;
export type Dock = (typeof DOCKS)[number];

const KEY = "diary-tools";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(): Dock {
  try {
    const saved = localStorage.getItem(KEY);
    return DOCKS.find((dock) => dock === saved) ?? "top";
  } catch {
    return "top";
  }
}

export function useDock() {
  return useSyncExternalStore<Dock>(subscribe, read, () => "top");
}

export function chooseDock(dock: Dock) {
  try {
    localStorage.setItem(KEY, dock);
  } catch {
    // Storage is blocked: nothing to remember it with.
  }
  listeners.forEach((listener) => listener());
}
