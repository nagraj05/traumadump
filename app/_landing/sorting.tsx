"use client";

import { Fragment, useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { noise } from "../_lib/noise";

const ENTRY =
  "Couldn’t sleep again. Kept replaying one conversation from Tuesday. Walked the long way home, bought oranges, felt slightly more like a person. Wrote it all down. It’s smaller now.";
const WORDS = ENTRY.split(" ");

// Timeline proportions: the page slides in, then the words find their lines.
const RISE = 1;
const SETTLE_AT = 0.9;

/** Where each word floats before it is written down, as fractions of the viewport. */
const SCATTER = WORDS.map((_, i) => {
  const columns = 5;
  const rows = Math.ceil(WORDS.length / columns);
  // Shuffle through the cells (7 is coprime with the cell count) so neighbours part ways.
  const cell = (i * 7) % (columns * rows);
  return {
    x: ((cell % columns) + noise(i) * 0.55) / columns,
    y: (Math.floor(cell / columns) + 0.1 + noise(i + 50) * 0.6) / rows,
    rotation: (noise(i + 100) - 0.5) * 90,
    scale: 0.55 + noise(i + 150) * 0.95,
  };
});

export function Sorting() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const words = gsap.utils.toArray<HTMLElement>("[data-word]");
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        timeline.fromTo(
          "[data-sheet]",
          { yPercent: 100 },
          { yPercent: 0, duration: RISE, ease: "none" },
          0,
        );

        words.forEach((word, i) => {
          const from = SCATTER[i];
          // The word turns from chalk to ink as the page's edge passes under it.
          timeline.fromTo(
            word,
            { color: "#e4e9ff" },
            { color: "#2135b8", duration: 0.06, ease: "none" },
            Math.max(0, (1 - from.y) * RISE - 0.08),
          );
          timeline.fromTo(
            word,
            {
              x: () => from.x * window.innerWidth - word.offsetLeft,
              y: () => from.y * window.innerHeight - word.offsetTop,
              rotation: from.rotation,
              scale: from.scale,
            },
            { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: "power2.inOut" },
            SETTLE_AT + i * 0.045,
          );
        });

        // Hold the finished page for a beat before it scrolls away.
        timeline.to({}, { duration: 0.35 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="A sample entry" className="sorting-track relative">
      <div className="sticky top-0 h-svh min-h-[calc(var(--rule)*9)] overflow-clip">
        <div data-sheet className="ruled absolute inset-0" />
        <p className="handwriting max-w-[calc(var(--margin-x)+20em)] pt-[calc(var(--rule)*1.27)] pr-[5vw] pl-(--margin-x)">
          {WORDS.map((word, i) => (
            <Fragment key={i}>
              <span data-word className="relative inline-block">
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
