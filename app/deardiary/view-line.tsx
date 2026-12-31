"use client";

import { useMemo, useRef } from "react";
import { gsap } from "../_lib/gsap";
import { noise } from "../_lib/noise";
import { MONTHS } from "./months";
import { useEntrance, useNudge } from "./use-view";
import type { ViewProps } from "./views";
import "./views.css";

const WIDTH = 310;
const BASE = 98;

/** The year as one pen line: flat on quiet days, a scribble on the ones written about. */
export function LineView({ year, today, months, origins, onOpen }: ViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const lines = useMemo(
    () => months.map((month, index) => monthLine(year, index, month.days, month.current ? today : null)),
    [months, year, today],
  );

  useEntrance(root, year, (find) => {
    // Months still to come have no line, so the pen stops at today by itself.
    const paths = find("[data-ink]");
    const wait = origins.current ? 0.1 : 0.2;
    gsap.from(find("[data-label]"), { opacity: 0, duration: 0.6, stagger: 0.12, delay: wait });
    const tl = gsap.timeline({ delay: wait });
    for (const path of paths) {
      const share = (path as SVGPathElement).getTotalLength();
      tl.fromTo(
        path,
        { strokeDashoffset: 1.002 },
        { strokeDashoffset: 0, duration: 0.14 + Math.min(0.5, share / 4500), ease: "none" },
      );
    }
    // A busy year has a lot of ink in it, but nobody wants to wait for it.
    tl.timeScale(Math.max(1, tl.duration() / 3));
    tl.from(find("[data-pen]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(3)" });
  });

  const nudge = useNudge(redraw);

  return (
    <div ref={root}>
      <ol className="line-year">
        {MONTHS.map((month, index) => {
          const { ahead, status, days } = months[index];
          const { d, end, spots } = lines[index];
          return (
            <li key={month.name} data-intro data-month={index}>
              <button
                type="button"
                disabled={!today || ahead}
                aria-label={`${month.name} ${year ?? ""}, ${status}`}
                className="view-month"
                {...nudge}
                onClick={(e) => onOpen(index, e.currentTarget.getBoundingClientRect())}
              >
                <svg aria-hidden viewBox={`0 0 ${WIDTH} 118`} fill="none">
                  {(ahead || end < WIDTH) && (
                    <path
                      d={`M${ahead ? 0 : end + 10} ${BASE}H${WIDTH}`}
                      stroke="currentColor"
                      strokeOpacity={0.5}
                      strokeWidth={2}
                      strokeDasharray="0.1 9"
                      strokeLinecap="round"
                    />
                  )}
                  {!ahead && (
                    <path
                      data-ink
                      d={d}
                      pathLength={1}
                      strokeDasharray="1 2"
                      stroke="currentColor"
                      strokeWidth={2.3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {/* Nothing to see: they say where each day is when its page flies away. */}
                  {days.map((day, i) => (
                    <circle key={day} data-day={day} cx={spots[i]} cy={BASE - 30} r={0.1} />
                  ))}
                  {!ahead && end < WIDTH && <circle data-pen cx={end} cy={BASE} r={5} fill="var(--pen)" />}
                </svg>
                <span data-label className="on-scene view-label">
                  <b>{month.name}</b> {days.length > 0 && days.length}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const redraw = (find: (selector: string) => Element[]) => {
  const ink = find("[data-ink]");
  if (!ink.length) return;
  return gsap.fromTo(
    ink,
    { strokeDashoffset: 1.002 },
    { strokeDashoffset: 0, duration: 1.1, ease: "power1.inOut", overwrite: true },
  );
};

/** Draws a month from left to right. `until` is today, if the month isn't over. */
function monthLine(year = 0, index: number, days: string[], until: Date | null) {
  const length = new Date(year, index + 1, 0).getDate();
  const step = WIDTH / length;
  const last = until ? until.getDate() : length;
  const written = new Set(days.map((day) => Number(day.slice(8))));
  const points: number[][] = [[0, BASE]];
  const spots: number[] = [];

  for (let day = 1; day <= last; day++) {
    const x = (day - 1) * step;
    const seed = (year * 12 + index) * 400 + day * 12;
    if (!written.has(day)) {
      points.push([x + step / 2, BASE + (noise(seed) - 0.5) * 3]);
      continue;
    }
    spots.push(x + step / 2);
    points.push(...scribble(seed, step).map(([dx, dy]) => [x + dx, BASE - dy]));
  }
  const end = until && last < length ? last * step : WIDTH;
  points.push([end, BASE]);

  // Through the middle of each pair of points, which rounds the corners like a pen would.
  let d = `M${points[0].join(" ")}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  return { d: `${d}L${end} ${BASE}`, end, spots };
}

/** One day's worth of feelings, as [across, up]. */
function scribble(seed: number, step: number) {
  const size = 16 + noise(seed + 1) * 24;
  const kind = Math.floor(noise(seed + 2) * 3);
  if (kind === 0) {
    // Zigzag
    return Array.from({ length: 9 }, (_, q) => [
      (step * q) / 8 + (noise(seed + q) - 0.5) * 8,
      q === 0 || q === 8 ? 0 : q % 2 ? size * (1.1 + noise(seed + 3 + q) * 0.9) : -6 * noise(seed + q),
    ]);
  }
  const turns = 2 + Math.floor(noise(seed + 3) * 3);
  return Array.from({ length: turns * 10 + 1 }, (_, q) => {
    const t = q / (turns * 10);
    const angle = t * turns * Math.PI * 2;
    if (kind === 1) {
      // Loops that shrink as they go
      const r = size * (1 - t * 0.5);
      return [step * t + Math.sin(angle) * r * 0.75, (1 - Math.cos(angle)) * r];
    }
    // A knot
    const swell = Math.sin(t * Math.PI);
    return [
      step * t + swell * Math.cos(angle * 1.4) * size * 0.9,
      swell * size * (1.1 + Math.sin(angle)),
    ];
  });
}
