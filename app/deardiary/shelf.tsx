"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { useToday } from "../_lib/use-today";
import { Book } from "./book";
import { MONTHS } from "./months";
import { OpenBook } from "./open-book";
import "./shelf.css";

// One long shelf on wide screens, two short ones on narrow screens.
const ROWS = [0, 6];

export function Shelf({
  written,
  children,
}: {
  /** Days that have an entry, as YYYY-MM-DD. */
  written: string[];
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const today = useToday();
  const [opened, setOpened] = useState<{ index: number; from: DOMRect } | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline()
          .set("[data-intro]", { visibility: "visible" })
          .from("[data-slot]", {
            y: () => -window.innerHeight,
            rotation: (i: number) => (i % 2 ? 14 : -11),
            duration: 1.1,
            ease: "bounce.out",
            stagger: 0.07,
          });

        // The shelf turns a little to follow the pointer.
        const turn = gsap.quickTo("[data-scene]", "rotationY", { duration: 0.9, ease: "power3" });
        const tilt = gsap.quickTo("[data-scene]", "rotationX", { duration: 0.9, ease: "power3" });
        const follow = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          turn(-16 + (event.clientX / window.innerWidth - 0.5) * 14);
          tilt(-14 - (event.clientY / window.innerHeight - 0.5) * 8);
        };
        window.addEventListener("pointermove", follow);
        return () => window.removeEventListener("pointermove", follow);
      });
    },
    { scope: root },
  );

  const pull = contextSafe((slot: Element | null, out: boolean) => {
    const book = slot?.querySelector<HTMLElement>("[data-book]");
    if (!book) return;
    gsap.to(book, {
      z: book.offsetWidth * (out ? 0.25 : -0.5),
      rotationY: out ? 58 : 90,
      duration: window.matchMedia(MOTION_OK).matches ? 0.55 : 0,
      ease: "power3.out",
      overwrite: true,
    });
  });

  return (
    <div
      ref={root}
      className="flex min-h-svh flex-col overflow-clip px-[4vw] pt-[max(2rem,5vh)] pb-[8vh] text-ink-pale"
    >
      <header className="flex items-start justify-between gap-6">
        <h1 className="text-5xl leading-none font-bold tracking-[-0.04em] sm:text-7xl">
          Dear diary,
        </h1>
        <div className="flex h-12 items-center gap-5 text-2xl font-medium tabular-nums sm:text-3xl">
          {today?.getFullYear()}
          {children}
        </div>
      </header>

      <div className="shelf flex flex-1 items-center justify-center pt-[8vh]">
        <div data-scene className="shelf-scene flex flex-col gap-[7svh] lg:flex-row lg:gap-0">
          {ROWS.map((start) => (
            <ol
              key={start}
              start={start + 1}
              className="relative flex items-end justify-center gap-[calc(var(--shelf-h)*0.022)] px-[calc(var(--shelf-h)*0.03)] lg:px-[calc(var(--shelf-h)*0.011)]"
            >
              {MONTHS.slice(start, start + 6).map((month, i) => {
                const index = start + i;
                return (
                  <li
                    key={month.name}
                    data-intro
                    data-slot
                    className="shelf-slot"
                    style={
                      {
                        "--h": `calc(var(--shelf-h) * ${month.height})`,
                        width: `calc(var(--h) * ${month.thickness})`,
                      } as CSSProperties
                    }
                  >
                    {/* Hidden here, not on the slot: GSAP owns the slot's visibility. */}
                    <div
                      aria-hidden
                      className={opened?.index === index ? "invisible contents" : "contents"}
                    >
                      <Book month={month} ribbon={today?.getMonth() === index} />
                    </div>
                    <button
                      type="button"
                      aria-label={`Open ${month.name}`}
                      className="absolute inset-0 cursor-pointer"
                      onPointerEnter={(e) => pull(e.currentTarget.parentElement, true)}
                      onPointerLeave={(e) => pull(e.currentTarget.parentElement, false)}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(":focus-visible")) {
                          pull(e.currentTarget.parentElement, true);
                        }
                      }}
                      onBlur={(e) => pull(e.currentTarget.parentElement, false)}
                      onClick={(e) => {
                        pull(e.currentTarget.parentElement, false);
                        setOpened({ index, from: e.currentTarget.getBoundingClientRect() });
                      }}
                    />
                  </li>
                );
              })}
              <li aria-hidden role="presentation" className="shelf-board" />
            </ol>
          ))}
        </div>
      </div>

      {opened && today && (
        <OpenBook
          index={opened.index}
          from={opened.from}
          today={today}
          written={written}
          onClosed={() => setOpened(null)}
        />
      )}
    </div>
  );
}
