"use client";

import { useRef, useSyncExternalStore } from "react";
import { gsap, MOTION_OK, noise, useGSAP } from "./gsap";

// A tab left open overnight picks up the new date when it is looked at again.
function onReturn(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

/** Today in the reader's own time zone. Null in the prerendered HTML. */
function useToday() {
  const key = useSyncExternalStore(
    onReturn,
    () => new Date().toDateString(),
    () => null,
  );
  if (!key) return null;

  const date = new Date(key);
  const year = date.getFullYear();
  const dayOf = (d: Date) =>
    Math.round((Date.UTC(year, d.getMonth(), d.getDate()) - Date.UTC(year, 0, 0)) / 864e5);
  return {
    label: date.toLocaleDateString("en", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
    day: dayOf(date),
    total: dayOf(new Date(year, 11, 31)),
  };
}

/** One hand-drawn tally stroke; every fifth crosses the four before it. */
function strokePath(index: number) {
  const n = index % 5;
  const wobble = (k: number) => (noise(index * 4 + k) - 0.5) * 3;
  if (n === 4) {
    return `M${1 + wobble(0)} ${29 + wobble(1)} L${43 + wobble(2)} ${9 + wobble(3)}`;
  }
  const x = 8 + n * 9;
  return `M${x + wobble(0)} ${4 + wobble(1)} Q${x + wobble(2)} 20 ${x + wobble(3)} ${36 + wobble(1)}`;
}

export function Today() {
  const root = useRef<HTMLDivElement>(null);
  const today = useToday();
  const day = today?.day ?? 0;
  const total = today?.total ?? 365;

  useGSAP(
    () => {
      if (!day) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-stroke]",
          { strokeDasharray: "1 2", strokeDashoffset: 1.05 },
          {
            strokeDashoffset: 0,
            duration: 1,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-tally]",
              start: "top 80%",
              end: "bottom 65%",
              scrub: 0.5,
            },
          },
        );

        // Written left to right, like a pen moving across the line.
        gsap.fromTo(
          "[data-written]",
          { clipPath: "inset(-20% 100% -20% 0%)" },
          {
            clipPath: "inset(-20% -5% -20% 0%)",
            duration: 1.3,
            stagger: 0.9,
            ease: "power1.inOut",
            scrollTrigger: { trigger: "#today", start: "top 45%" },
          },
        );
      });
    },
    { scope: root, dependencies: [day, total], revertOnUpdate: true },
  );

  return (
    <div ref={root}>
      <section className="bg-paper px-[4vw] py-[16vh]">
        <h2 className="max-w-[16ch] text-5xl leading-none font-bold tracking-[-0.035em] text-balance sm:text-7xl lg:text-8xl">
          {today ? `Day ${day} of ${total}.` : "Every day."} One page each.
        </h2>
        <div
          data-tally
          aria-hidden
          className="mt-[10vh] grid grid-cols-[repeat(auto-fill,minmax(2.4rem,1fr))] gap-x-3 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(3.6rem,1fr))] sm:gap-x-5 sm:gap-y-7"
        >
          {Array.from({ length: Math.ceil(total / 5) }, (_, group) => (
            <svg
              key={group}
              viewBox="-2 0 48 40"
              fill="none"
              strokeWidth={2.4}
              strokeLinecap="round"
              className="w-full overflow-visible"
            >
              {Array.from({ length: Math.min(5, total - group * 5) }, (_, n) => {
                const index = group * 5 + n;
                const d = strokePath(index);
                return (
                  <g key={n}>
                    <path d={d} className="stroke-rule-line" />
                    {index < day && (
                      <path
                        data-stroke
                        d={d}
                        pathLength={1}
                        className={index === day - 1 ? "stroke-margin-red" : "stroke-ink"}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          ))}
        </div>
      </section>

      <section
        id="today"
        tabIndex={-1}
        aria-label="Today"
        className="ruled min-h-svh outline-none"
      >
        <div className="handwriting pt-[calc(var(--rule)*1.27)] pr-[5vw] pl-(--margin-x)">
          <p data-written className="min-h-(--rule) w-fit text-margin-red">
            {today?.label}
          </p>
          <p data-written className="w-fit">
            Start anywhere.
          </p>
        </div>
      </section>
    </div>
  );
}
