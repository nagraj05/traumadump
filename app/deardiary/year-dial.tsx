"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

/** Which row sits in the middle, as a fraction while it is still moving. */
function position(dial: HTMLElement) {
  const row = dial.querySelector("label")?.offsetHeight;
  return row ? dial.scrollTop / row : null;
}

/** Turns and fades each year by how far it is from the middle. */
function paint(dial: HTMLElement) {
  const middle = position(dial);
  if (middle === null) return;
  dial.querySelectorAll<HTMLElement>("[data-year]").forEach((year, i) => {
    const away = i - middle;
    const distance = Math.min(Math.abs(away), 2);
    year.style.opacity = String(1 - distance * 0.55);
    year.style.transform = `rotateX(${-away * 42}deg) scale(${1 - distance * 0.2})`;
  });
}

/** Scroll, click or use the arrow keys to pick a year. */
export function YearDial({
  years,
  value,
  onChange,
}: {
  years: number[];
  value: number;
  onChange: (year: number) => void;
}) {
  const dial = useRef<HTMLFieldSetElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const placed = useRef(false);

  // Bring the chosen year to the middle, unless scrolling already put it there.
  useLayoutEffect(() => {
    const element = dial.current;
    if (!element) return;
    const middle = position(element);
    const index = years.indexOf(value);
    if (middle !== null && Math.round(middle) !== index) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const row = element.querySelector("label")!.offsetHeight;
      element.scrollTo({
        top: index * row,
        behavior: placed.current && !still ? "smooth" : "instant",
      });
    }
    placed.current = true;
    paint(element);
  }, [value, years]);

  useEffect(() => () => clearTimeout(settle.current), []);

  return (
    <fieldset
      ref={dial}
      className="year-dial w-fit min-w-0"
      onScroll={(e) => {
        const element = e.currentTarget;
        paint(element);
        clearTimeout(settle.current);
        settle.current = setTimeout(() => {
          const middle = position(element);
          const year = middle === null ? undefined : years[Math.round(middle)];
          if (year !== undefined && year !== value) onChange(year);
        }, 110);
      }}
    >
      <legend className="sr-only">Year</legend>
      {years.map((year) => (
        <label key={year}>
          <input
            type="radio"
            name="diary-year"
            className="peer sr-only"
            checked={year === value}
            onChange={() => onChange(year)}
          />
          <span
            data-year
            className="text-2xl leading-none font-bold tracking-[-0.03em] tabular-nums peer-focus-visible:underline"
          >
            {year}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
