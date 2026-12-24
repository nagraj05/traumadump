"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { THEMES, type Theme } from "./themes";

const KEY = "diary-theme";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    return THEMES.find((t) => t.id === saved)?.id ?? "ink";
  } catch {
    return "ink";
  }
}

export function useTheme() {
  return useSyncExternalStore<Theme>(subscribe, read, () => "ink");
}

export function chooseTheme(theme: Theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage is blocked: nothing to remember it with.
  }
  listeners.forEach((listener) => listener());
}

/** Puts the saved theme on <html>: by script before the first paint, then by React. */
export function ThemeRoot() {
  const theme = useTheme();
  useLayoutEffect(() => {
    document.documentElement.dataset.diaryTheme = theme;
  }, [theme]);

  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `try{document.documentElement.dataset.diaryTheme=localStorage.getItem("${KEY}")||"ink"}catch{}`,
      }}
    />
  );
}
