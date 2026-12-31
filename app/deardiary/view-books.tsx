"use client";

import { useRef } from "react";
import { Book } from "./book";
import { MONTHS } from "./months";
import { useLivingBooks } from "./use-living-books";
import type { ViewProps } from "./views";

/** The year as twelve books. */
export function BooksView({ year, today, months, opened, onOpen }: ViewProps) {
  const root = useRef<HTMLDivElement>(null);
  useLivingBooks(root, year);

  return (
    <div ref={root}>
      <ol className="library grid grid-cols-3 gap-x-5 gap-y-8 sm:grid-cols-4 sm:gap-x-10 sm:gap-y-10">
        {MONTHS.map((month, index) => {
          const { ahead, current, status } = months[index];
          return (
            <li key={month.name} data-intro data-month={index} className="cover-slot">
              <button
                type="button"
                disabled={!today || ahead}
                aria-label={`${month.name} ${year ?? ""}, ${status}`}
                className="cover-button block w-full cursor-pointer text-left outline-offset-8 disabled:cursor-default disabled:opacity-40"
                onClick={(e) =>
                  onOpen(
                    index,
                    e.currentTarget.querySelector(".cover-book")!.getBoundingClientRect(),
                  )
                }
              >
                {/* Hidden here, not on the slot: GSAP owns the slot's visibility. */}
                <span
                  aria-hidden
                  className={`cover-book block ${opened === index ? "invisible" : ""}`}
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
  );
}
