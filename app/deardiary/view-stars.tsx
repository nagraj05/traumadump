"use client";

import { useMemo, useRef } from "react";
import { gsap } from "../_lib/gsap";
import { noise } from "../_lib/noise";
import { monthSky } from "./constellations";
import { MONTHS } from "./months";
import { distances, useEntrance, useNudge } from "./use-view";
import type { ViewProps } from "./views";
import "./views.css";

/** The year as real constellations. Each page written lights the next brightest star. */
export function StarsView({ year, today, months, origins, onOpen }: ViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const skies = useMemo(
    () =>
      months.map((_, index) => monthSky(index, new Date(year ?? 2025, index + 1, 0).getDate())),
    [months, year],
  );

  useEntrance(root, year, (find) => {
    const stars = find("[data-day]");
    const from = distances(stars, origins);
    gsap.from(find("[data-label], [data-dark]"), { opacity: 0, duration: 0.9 });
    gsap.from(find("[data-bond]"), {
      strokeDashoffset: 1.02,
      duration: 0.5,
      ease: "power1.inOut",
      delay: from ? 1.1 : 0.7,
      stagger: { amount: 0.9 },
    });
    if (!stars.length) return;
    gsap.from(stars, {
      ...(from ? { x: (i) => from[i].x, y: (i) => from[i].y, scale: 2.4 } : { scale: 0 }),
      rotation: 180,
      transformOrigin: "50% 50%",
      duration: from ? 1.25 : 0.7,
      ease: from ? "power3.inOut" : "back.out(2.5)",
      stagger: { amount: from ? 0.5 : 0.8, from: "random" },
    });
  });

  const nudge = useNudge(shine);

  return (
    <div ref={root}>
      <ol className="stars-year">
        {MONTHS.map((month, index) => {
          const { ahead, status, days } = months[index];
          const { name, stars, lines } = skies[index];
          return (
            <li key={month.name} data-intro data-month={index}>
              <button
                type="button"
                disabled={!today || ahead}
                aria-label={`${month.name} ${year ?? ""}, ${name}, ${status}`}
                className="view-month"
                {...nudge}
                onClick={(e) => onOpen(index, e.currentTarget.getBoundingClientRect())}
              >
                <svg aria-hidden viewBox="0 0 100 100" fill="none">
                  {lines.map(([a, b]) => {
                    const joined = a < days.length && b < days.length;
                    return (
                      <path
                        key={`${a}-${b}`}
                        d={`M${stars[a].x} ${stars[a].y}L${stars[b].x} ${stars[b].y}`}
                        {...(joined
                          ? { "data-bond": true, pathLength: 1, strokeDasharray: "1 2" }
                          : { "data-dark": true })}
                        stroke="currentColor"
                        strokeOpacity={joined ? 0.85 : 0.32}
                        strokeWidth={joined ? 0.9 : 0.6}
                      />
                    );
                  })}
                  {stars.map(({ x, y, r, tint }, i) =>
                    days[i] ? (
                      <g key={i} data-day={days[i]}>
                        <g data-shine>
                          <path
                            // The brightest few twinkle; all of them at once is a lot to repaint.
                            className={i < 5 ? "star star-twinkle" : "star"}
                            style={{ fill: tint, animationDelay: `${-noise(index * 40 + i) * 4}s` }}
                            d={sparkle(x, y, r)}
                          />
                        </g>
                      </g>
                    ) : (
                      <circle key={i} data-dark cx={x} cy={y} r={r * 0.22} fill="currentColor" fillOpacity={0.7} />
                    ),
                  )}
                </svg>
                <span data-label className="on-scene view-label justify-center">
                  <b>{month.name}</b> {days.length > 0 && days.length}
                </span>
                <span
                  data-label
                  className="on-scene block text-center font-hand text-2xl leading-[1.4rem]"
                >
                  {name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const shine = (find: (selector: string) => Element[]) => {
  const stars = find("[data-shine]");
  if (!stars.length) return;
  return gsap.fromTo(
    stars,
    { scale: 1, rotation: 0, transformOrigin: "50% 50%" },
    {
      keyframes: [
        { scale: 1.9, rotation: 45, duration: 0.25, ease: "power2.out" },
        { scale: 1, rotation: 90, duration: 0.5, ease: "power2.inOut" },
      ],
      stagger: { amount: 0.5 },
      overwrite: true,
    },
  );
};

/** A four-pointed star. */
function sparkle(x: number, y: number, r: number) {
  const n = (value: number) => value.toFixed(2);
  const k = r * 0.16;
  return `M${n(x)} ${n(y - r)}Q${n(x + k)} ${n(y - k)} ${n(x + r)} ${n(y)}Q${n(x + k)} ${n(y + k)} ${n(x)} ${n(y + r)}Q${n(x - k)} ${n(y + k)} ${n(x - r)} ${n(y)}Q${n(x - k)} ${n(y - k)} ${n(x)} ${n(y - r)}Z`;
}
