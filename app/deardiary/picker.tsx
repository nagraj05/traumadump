"use client";

import { useId, type ReactNode } from "react";

/** A button that opens a small panel of pictures to choose from. */
export function Picker<T extends string>({
  title,
  value,
  options,
  onChoose,
  icon,
  closes = false,
}: {
  title: string;
  value: T;
  options: { id: T; label: string; preview: ReactNode }[];
  onChoose: (value: T) => void;
  icon: ReactNode;
  /** Close the panel after a click, so it isn't in the way of what changed. */
  closes?: boolean;
}) {
  const id = useId();

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={`${title}: ${options.find((option) => option.id === value)?.label}`}
        data-tip={title}
        className="grid h-11 w-9 cursor-pointer sm:w-11 place-items-center rounded-full transition-[rotate] duration-300 outline-offset-0 hover:-rotate-12"
      >
        {icon}
        <span className="thumb-label">{title}</span>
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
          <legend className="sr-only">{title}</legend>
          {options.map((option) => (
            <label
              key={option.id}
              className="group w-32 cursor-pointer"
              onClick={(e) => {
                // Arrow keys arrive here as clicks too, with a detail of 0.
                if (closes && e.detail) document.getElementById(id)?.hidePopover();
              }}
            >
              <input
                type="radio"
                name={id}
                className="peer sr-only"
                checked={value === option.id}
                onChange={() => onChoose(option.id)}
              />
              <span
                aria-hidden
                className="relative block h-20 overflow-hidden rounded-[0.7rem_0.5rem_0.8rem_0.5rem] outline-offset-2 outline-ink peer-checked:outline-3 peer-focus-visible:outline-3 peer-focus-visible:outline-dashed"
              >
                {option.preview}
              </span>
              <span className="mt-1.5 block font-medium peer-checked:font-bold">{option.label}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </>
  );
}
