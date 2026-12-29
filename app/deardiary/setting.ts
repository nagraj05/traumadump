import { useSyncExternalStore } from "react";

/** A small choice remembered in this browser. The first option is the default. */
export function createSetting<T extends string>(key: string, options: readonly [T, ...T[]]) {
  const [fallback] = options;
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  };

  const read = (): T => {
    try {
      const saved = localStorage.getItem(key);
      return options.find((option) => option === saved) ?? fallback;
    } catch {
      return fallback;
    }
  };

  return {
    useSetting: () => useSyncExternalStore<T>(subscribe, read, () => fallback),
    choose: (option: T) => {
      try {
        localStorage.setItem(key, option);
      } catch {
        // Storage is blocked: nothing to remember it with.
      }
      listeners.forEach((listener) => listener());
    },
  };
}
