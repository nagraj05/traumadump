"use client";

import { useId } from "react";
import { Scene } from "./scenes";
import { chooseTheme, useTheme } from "./theme";
import { THEMES } from "./themes";

/** A brush that opens a small panel of live theme previews. */
export function ThemePicker() {
  const theme = useTheme();
  const id = useId();

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={`Theme: ${THEMES.find((t) => t.id === theme)?.label}`}
        data-tip="Theme"
        className="grid h-11 w-9 cursor-pointer sm:w-11 place-items-center rounded-full transition-[rotate] duration-300 outline-offset-0 hover:-rotate-12"
      >
        <svg aria-hidden viewBox="0 0 48 48" fill="none" className="size-8">
          <path
            d="M42 6C33 10 24 18 19 26L25 32C33 26 39 16 42 6Z M19 26C12 26 10 31 10 35C10 39 8 41 5 42C13 45 25 43 25 32"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="thumb-label">Theme</span>
      </button>
      <div
        id={id}
        popover="auto"
        onBeforeToggle={(e) => {
          if (e.newState !== "open") return;
          const button = e.currentTarget.previousElementSibling!.getBoundingClientRect();
          const { style } = e.currentTarget;
          // In the bottom bar: centred just above it, and it stays put like the bar does.
          if (button.top > window.innerHeight / 2) {
            style.cssText = `position:fixed;inset:auto 0 ${window.innerHeight - button.top + 16}px;margin-inline:auto`;
            return;
          }
          // In the header: hang it from the button. Absolute, so it scrolls with the page.
          style.cssText = "";
          const right = document.documentElement.clientWidth - button.right;
          style.top = `${button.bottom + window.scrollY + 10}px`;
          style.right = `${Math.max(12, right - 60)}px`;
        }}
        className="absolute inset-auto m-0 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[1.1rem_0.8rem_1.2rem_0.9rem] bg-surface p-4 text-ink text-shadow-none shadow-[0_24px_50px_-12px_rgb(6_10_40/0.55)]"
      >
        <fieldset className="grid grid-cols-2 gap-x-4 gap-y-3">
          <legend className="sr-only">Theme</legend>
          {THEMES.map(({ id: value, label }) => (
            <label key={value} className="group w-32 cursor-pointer">
              <input
                type="radio"
                name={id}
                className="peer sr-only"
                checked={theme === value}
                onChange={() => chooseTheme(value)}
              />
              <span
                aria-hidden
                className="relative block h-20 overflow-hidden rounded-[0.7rem_0.5rem_0.8rem_0.5rem] outline-offset-2 outline-ink peer-checked:outline-3 peer-focus-visible:outline-3 peer-focus-visible:outline-dashed"
              >
                <span className="absolute top-0 left-0 block h-[25rem] w-[40rem] origin-top-left scale-20">
                  <Scene theme={value} />
                </span>
              </span>
              <span className="mt-1.5 block font-medium peer-checked:font-bold">{label}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </>
  );
}
