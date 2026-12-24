"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { useToday } from "../_lib/use-today";
import { Book } from "./book";
import { MONTHS } from "./months";
import { OpenBook } from "./open-book";
import "./shelf.css";
import { SignOutButton } from "./sign-out";
import { ThemePicker } from "./theme-picker";
import { useOwner } from "./use-owner";
import { YearDial } from "./year-dial";

const FIRST_YEAR = 2025;

const pages = (count: number) => `${count} ${count === 1 ? "page" : "pages"}`;

export function Shelf({
  written,
  name,
  children,
}: {
  /** Days that have an entry, as YYYY-MM-DD. */
  written: string[];
  /** The owner's name as the server knows it. Empty if they have none. */
  name: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const today = useToday();
  // The browser hears about a new name first, right after it is changed.
  const firstName = (useOwner()?.owner.name ?? name).trim().split(/\s+/)[0];
  const [picked, setPicked] = useState<number | null>(null);
  const [opened, setOpened] = useState<{ index: number; from: DOMRect } | null>(null);

  const thisYear = today?.getFullYear();
  const year = picked ?? thisYear;
  const years = useMemo(
    () =>
      thisYear ? Array.from({ length: thisYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i) : [],
    [thisYear],
  );
  const counts = useMemo(() => {
    const perMonth = Array<number>(12).fill(0);
    for (const key of written) {
      if (Number(key.slice(0, 4)) === year) perMonth[Number(key.slice(5, 7)) - 1] += 1;
    }
    return perMonth;
  }, [written, year]);
  const total = counts.reduce((sum, n) => sum + n, 0);

  useGSAP(
    () => {
      if (!year) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline()
          .set("[data-intro]", { visibility: "visible" })
          .from("[data-intro]", {
            y: 48,
            opacity: 0,
            duration: 0.55,
            ease: "power3.out",
            stagger: 0.03,
          });
      });
    },
    { scope: root, dependencies: [year], revertOnUpdate: true },
  );

  return (
    <div ref={root} className="flex min-h-svh flex-col px-[4vw] pt-[max(1.5rem,4vh)] pb-16 lg:py-6">
      <header className="on-scene flex min-h-20 items-center justify-between gap-3">
        <div>
          <h1 className="wrap-anywhere text-[2rem] leading-none font-bold tracking-[-0.04em] sm:text-5xl">
            Dear {firstName || "diary"},
          </h1>
          <p aria-live="polite" className="mt-2 font-medium sm:text-lg">
            {year && (total ? `${pages(total)} written in ${year}` : `Nothing written in ${year}`)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-6">
          {year && <YearDial years={years} value={year} onChange={setPicked} />}
          <ThemePicker />
          <SignOutButton />
          {children}
        </div>
      </header>

      <div className="mt-8 lg:my-auto lg:pt-6">
        <ol className="library grid grid-cols-3 gap-x-5 gap-y-8 sm:grid-cols-4 sm:gap-x-10 sm:gap-y-10">
          {MONTHS.map((month, index) => {
            const ahead = Boolean(today && year && new Date(year, index, 1) > today);
            const current = year === thisYear && today?.getMonth() === index;
            const status = ahead
              ? "Not yet"
              : counts[index]
                ? pages(counts[index])
                : current
                  ? "This month"
                  : "Empty";
            return (
              <li key={month.name} data-intro className="cover-slot">
                <button
                  type="button"
                  disabled={!today || ahead}
                  aria-label={`${month.name} ${year ?? ""}, ${status}`}
                  className="cover-button block w-full cursor-pointer text-left outline-offset-8 disabled:cursor-default disabled:opacity-40"
                  onClick={(e) =>
                    setOpened({
                      index,
                      from: e.currentTarget.querySelector(".cover-book")!.getBoundingClientRect(),
                    })
                  }
                >
                  {/* Hidden here, not on the slot: GSAP owns the slot's visibility. */}
                  <span
                    aria-hidden
                    className={`cover-book block ${opened?.index === index ? "invisible" : ""}`}
                  >
                    <Book index={index} year={year} ribbon={current} />
                  </span>
                  <span className="on-scene mt-3 block font-medium lg:mt-2 lg:leading-6">{status}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {opened && today && year && (
        <OpenBook
          index={opened.index}
          year={year}
          from={opened.from}
          today={today}
          written={written}
          onClosed={() => setOpened(null)}
        />
      )}
    </div>
  );
}
