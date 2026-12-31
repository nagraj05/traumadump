"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useCallback, useMemo, useRef, useState, useTransition, type ComponentType, type ReactNode } from "react";
import { FIRST_YEAR, toDateKey } from "../_lib/dates";
import { useToday } from "../_lib/use-today";
import { MOTION_OK } from "../_lib/gsap";
import { leaveView, rememberDays } from "./leave-view";
import { OpenBook } from "./open-book";
import { OpenSheet } from "./open-sheet";
import { PageLoader } from "./page-loader";
import "./shelf.css";
import { SignOutButton } from "./sign-out";
import { ThemePicker } from "./theme-picker";
import "./thumb-bar.css";
import { useOwner } from "./use-owner";
import { BooksView } from "./view-books";
import { LineView } from "./view-line";
import { ViewPicker } from "./view-picker";
import { PileView } from "./view-pile";
import { StarsView } from "./view-stars";
import { chooseView, useView, type MonthInfo, type Origins, type View, type ViewProps } from "./views";
import { YearDial } from "./year-dial";

// Memoised: a view is a lot of drawing, and nothing in it changes when the page around it does.
const SHOWN: Record<View, ComponentType<ViewProps>> = {
  books: memo(BooksView),
  pile: memo(PileView),
  line: memo(LineView),
  stars: memo(StarsView),
};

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
  const stage = useRef<HTMLDivElement>(null);
  const origins: Origins = useRef(null);
  const today = useToday();
  // The browser hears about a new name first, right after it is changed.
  const firstName = (useOwner()?.owner.name ?? name).trim().split(/\s+/)[0];
  const [picked, setPicked] = useState<number | null>(null);
  const [opened, setOpened] = useState<{ index: number; from: DOMRect } | null>(null);

  const open = useCallback(
    (index: number, from: DOMRect) => setOpened({ index, from }),
    [],
  );

  const router = useRouter();
  const [turning, startTurning] = useTransition();
  const todayHref = today && `/deardiary/${toDateKey(today)}`;

  const thisYear = today?.getFullYear();
  const year = picked ?? thisYear;
  const years = useMemo(
    () =>
      thisYear ? Array.from({ length: thisYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i) : [],
    [thisYear],
  );
  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index): MonthInfo => {
        const prefix = `${year}-${String(index + 1).padStart(2, "0")}-`;
        const days = written.filter((key) => key.startsWith(prefix)).sort();
        const ahead = Boolean(today && year && new Date(year, index, 1) > today);
        const current = Boolean(today && year === thisYear && today.getMonth() === index);
        const status = ahead
          ? "Not yet"
          : days.length
            ? pages(days.length)
            : current
              ? "This month"
              : "Empty";
        return { days, ahead, current, status };
      }),
    [written, year, thisYear, today],
  );
  const total = months.reduce((sum, { days }) => sum + days.length, 0);

  const pickYear = (next: number) => {
    // Another year's days were never on screen, so they have nowhere to fly from.
    origins.current = null;
    setPicked(next);
  };

  const view = useView();
  // The old view stays until it has cleared itself off the desk.
  const [leaving, setLeaving] = useState<View | null>(null);
  const shown = leaving ?? view;
  const Shown = SHOWN[shown];

  const switchTo = (next: View) => {
    chooseView(next);
    // Already on its way out: the new choice is what comes in.
    if (leaving || next === shown) return;
    if (!stage.current || !window.matchMedia(MOTION_OK).matches) return;
    origins.current = rememberDays(stage.current);
    setLeaving(shown);
    leaveView(stage.current, shown, next).eventCallback("onComplete", () => setLeaving(null));
  };

  return (
    <div className="flex min-h-svh flex-col px-[max(4vw,env(safe-area-inset-left),env(safe-area-inset-right))] pt-[max(1.5rem,4vh)] pb-16 max-md:pb-[calc(env(safe-area-inset-bottom)+7.25rem)] lg:py-6">
      <header className="on-scene flex min-h-20 items-center justify-between gap-3">
        <div>
          <h1 className="wrap-anywhere text-[2rem] leading-none font-bold tracking-[-0.04em] sm:text-5xl">
            Dear {firstName || "diary"},
          </h1>
          <p aria-live="polite" className="mt-2 font-medium sm:text-lg">
            {year && (total ? `${pages(total)} written in ${year}` : `Nothing written in ${year}`)}
          </p>
        </div>
        {/* On phones, signing out stays up here, out of the way of a stray thumb. */}
        <div className="md:hidden">
          <SignOutButton />
        </div>
        <div className="thumb-bar thumb-nav flex shrink-0 items-center md:gap-6">
          {year && <YearDial years={years} value={year} onChange={pickYear} />}
          {todayHref && (
            <Link
              href={todayHref}
              onNavigate={(e) => {
                // Take over so the loader shows from the moment of the tap.
                e.preventDefault();
                startTurning(() => router.push(todayHref));
              }}
              className="md:hidden"
            >
              <svg aria-hidden viewBox="0 0 48 48" fill="none">
                <path
                  d="M8 40C9 35 10 31 12 28L34 6C37 7 40 10 42 14L20 36C16 38 12 39 8 40Z M29 11C32 13 35 16 37 19"
                  stroke="currentColor"
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Today
            </Link>
          )}
          <ViewPicker value={view} onChoose={switchTo} />
          <ThemePicker />
          <div className="max-md:hidden">
            <SignOutButton />
          </div>
          {children}
        </div>
      </header>

      <div ref={stage} className={`mt-8 lg:pt-6 ${shown === "pile" ? "lg:mt-auto" : "lg:my-auto"}`}>
        <Shown
          year={year}
          today={today}
          months={months}
          // Only these two lift something out of the view.
          opened={shown === "books" || shown === "pile" ? opened?.index : undefined}
          origins={origins}
          onOpen={open}
        />
      </div>

      {opened &&
        today &&
        year &&
        (shown === "books" ? (
          <OpenBook {...opened} {...{ year, today, written }} onClosed={() => setOpened(null)} />
        ) : (
          <OpenSheet
            {...opened}
            {...{ year, today, written }}
            shape={shown}
            onClosed={() => setOpened(null)}
          />
        ))}
      {turning && (
        <PageLoader label="Finding your page…" className="page-loader-enter fixed inset-0 z-30" />
      )}
    </div>
  );
}
