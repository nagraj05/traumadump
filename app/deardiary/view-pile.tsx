"use client";

import { memo, useMemo, useRef } from "react";
import { toDateKey } from "../_lib/dates";
import { gsap } from "../_lib/gsap";
import { noise } from "../_lib/noise";
import { MONTHS } from "./months";
import { distances, useEntrance, useNudge } from "./use-view";
import type { ViewProps } from "./views";
import "./views.css";

/** The year as heaps of crumpled pages, one ball of paper for every day written. */
export function PileView({ year, today, months, opened, origins, onOpen }: ViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const heaps = useMemo(() => months.map(({ days }, index) => heap(days, index)), [months]);
  // Every month gets the same height, so all the floors line up.
  const height = Math.max(130, ...heaps.flat().map((ball) => ball.y + ball.r + 14));
  const todayKey = today && toDateKey(today);

  useEntrance(root, year, (find) => {
    const balls = find("[data-day]");
    gsap.from(find("[data-label]"), { opacity: 0, y: 10, duration: 0.5, stagger: 0.03 });
    if (!balls.length) return;
    const from = distances(balls, origins);
    if (from) {
      gsap.from(balls, {
        x: (i) => from[i].x,
        y: (i) => from[i].y,
        rotation: (i) => (noise(i) - 0.5) * 500,
        scale: 0.5,
        transformOrigin: "50% 50%",
        duration: 1.15,
        ease: "power3.inOut",
        stagger: { amount: 0.5, from: "random" },
      });
      return;
    }
    gsap.from(balls, {
      y: -height * 2.4,
      duration: 1,
      ease: "bounce.out",
      stagger: { amount: Math.min(1.5, balls.length * 0.06) },
    });
    gsap.from(balls, {
      rotation: (i) => (noise(i) - 0.5) * 400,
      transformOrigin: "50% 50%",
      duration: 1,
      ease: "power2.out",
      stagger: { amount: Math.min(1.5, balls.length * 0.06) },
    });
  });

  const nudge = useNudge(hop);

  return (
    <div ref={root}>
      <ol className="pile">
        {MONTHS.map((month, index) => {
          const { ahead, status, days } = months[index];
          return (
            <li key={month.name} data-intro data-month={index}>
              <button
                type="button"
                disabled={!today || ahead}
                aria-label={`${month.name} ${year ?? ""}, ${status}`}
                className="view-month"
                {...nudge}
                onClick={(e) =>
                  onOpen(
                    index,
                    // The page comes from the ball on top, or off the floor if there is none.
                    (
                      e.currentTarget.querySelector("[data-day]:last-of-type") ??
                      e.currentTarget.querySelector("[data-floor]")!
                    ).getBoundingClientRect(),
                  )
                }
              >
                <svg aria-hidden viewBox={`0 0 100 ${height}`} fill="none">
                  <path
                    data-floor
                    d={`M-4 ${height - 3}Q${20 + noise(index) * 60} ${height - 6 + noise(index + 50) * 5} 104 ${height - 3}`}
                    stroke="currentColor"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                  {heaps[index].map((ball, i) => (
                    <g key={days[i]} data-day={days[i]}>
                      <g
                        data-hop
                        className={opened === index && i === days.length - 1 ? "invisible" : ""}
                      >
                        <PaperBall
                          x={ball.x}
                          y={height - 4 - ball.y}
                          r={ball.r}
                          seed={index * 40 + i}
                          fresh={days[i] === todayKey}
                        />
                      </g>
                    </g>
                  ))}
                </svg>
                <span data-label className="on-scene view-label">
                  <b>{month.name.slice(0, 3)}</b> {days.length > 0 && days.length}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const hop = (find: (selector: string) => Element[]) => {
  const balls = find("[data-hop]");
  if (!balls.length) return;
  return gsap.fromTo(
    balls,
    { y: 0, rotation: 0, transformOrigin: "50% 50%" },
    {
      keyframes: [
        {
          y: (i: number) => -5 - noise(i + 9) * 16,
          rotation: (i: number) => (noise(i) - 0.5) * 50,
          duration: 0.2,
          ease: "power2.out",
        },
        { y: 0, rotation: 0, duration: 0.5, ease: "bounce.out" },
      ],
      stagger: { amount: 0.12, from: "end" },
      overwrite: true,
    },
  );
};

/** Drops the balls one at a time: each settles in the lowest spot it finds near the middle. */
function heap(days: string[], index: number) {
  const balls: { x: number; y: number; r: number }[] = [];
  days.forEach((_, i) => {
    const seed = index * 1000 + i * 20;
    const r = 11.5 + noise(seed) * 3.5;
    let best = { x: 50, y: Infinity, r, cost: Infinity };
    for (let k = 1; k < 18; k++) {
      const x = r - 6 + noise(seed + k) * (112 - 2 * r);
      let y = r;
      for (const other of balls) {
        // Paper gives a little, so they sit closer than hard balls would.
        const reach = (r + other.r) * 0.9;
        const dx = Math.abs(x - other.x);
        if (dx < reach) y = Math.max(y, other.y + Math.sqrt(reach * reach - dx * dx));
      }
      const cost = y + Math.abs(x - 50) * 0.8;
      if (cost < best.cost) best = { x, y, r, cost };
    }
    balls.push(best);
  });
  return balls;
}

const PAPER = ["#ffffff", "#edf0fb", "#cdd6f2", "#a9b7e4"];
const FRESH = ["#fff0bd", "#ffdc75", "#fcc63f", "#dda01f"];

/** Crumpled paper: facets around a few inner folds, lit from the top left. */
export const PaperBall = memo(function PaperBall({
  x,
  y,
  r,
  seed,
  fresh = false,
}: {
  x: number;
  y: number;
  r: number;
  seed: number;
  /** Today's page is yellow. */
  fresh?: boolean;
}) {
  const at = (k: number, of: number, reach: number, salt: number) => {
    const angle = ((k + (noise(seed * 50 + salt + k) - 0.5) * 0.85) / of) * Math.PI * 2;
    const far = r * reach * (0.8 + noise(seed * 50 + salt + 20 + k) * 0.3);
    return [x + Math.cos(angle) * far, y + Math.sin(angle) * far];
  };
  const outer = Array.from({ length: 10 }, (_, k) => at(k, 10, 1, 0));
  const inner = Array.from({ length: 5 }, (_, k) => at(k, 5, 0.48, 40));
  const tones = fresh ? FRESH : PAPER;
  const facets = [
    ...outer.map((point, k) => [point, outer[(k + 1) % 10], inner[Math.floor(k / 2)]]),
    ...inner.map((point, k) => [point, outer[(k * 2 + 2) % 10], inner[(k + 1) % 5]]),
    [inner[0], inner[1], inner[2]],
    [inner[0], inner[2], inner[3], inner[4]],
  ];
  const path = (points: number[][]) =>
    `M${points.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`;

  // One shape per tone rather than one per facet: a full year has hundreds of balls.
  const shapes = ["", "", "", ""];
  facets.forEach((points, k) => {
    const mx = points.reduce((sum, p) => sum + p[0], 0) / points.length - x;
    const my = points.reduce((sum, p) => sum + p[1], 0) / points.length - y;
    const shade = (mx + my) / r + 1 + (noise(seed * 50 + 80 + k) - 0.5) * 2.2;
    shapes[Math.max(0, Math.min(3, Math.round(shade * 1.4)))] += path(points);
  });

  return (
    <>
      <path d={path(outer)} fill={tones[1]} stroke="#7f8fcf" strokeWidth={1.6} strokeLinejoin="round" />
      {shapes.map(
        (d, tone) =>
          d && <path key={tone} d={d} fill={tones[tone]} stroke={tones[tone]} strokeWidth={0.4} />,
      )}
    </>
  );
});
