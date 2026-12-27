"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useTransition } from "react";
import { toDateKey } from "../_lib/dates";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { slashPath } from "../_lib/tally";
import { Book } from "./book";
import { MONTHS } from "./months";
import { PageLoader } from "./page-loader";

/** A book picked from the library: it flies up from its place and opens. */
export function OpenBook({
  index,
  year,
  from,
  today,
  written,
  onClosed,
}: {
  index: number;
  year: number;
  from: DOMRect;
  today: Date;
  written: string[];
  onClosed: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const carrier = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline>(null);
  const hiding = useRef(false);
  const month = MONTHS[index];
  const router = useRouter();
  const [turning, startTurning] = useTransition();

  // Opening and closing the dialog moves focus and so runs other components' handlers.
  // If one of those used GSAP inside this book's context, closing the book would revert
  // it too. So both happen outside it: here, and in a microtask on the way out.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    hiding.current = false;
    if (!element.open) element.showModal();
    element.focus();
    // Opening a day hides this page but keeps its state (React Activity). The modal
    // has to go or it would block the day's page; coming back opens the book again.
    return () => {
      hiding.current = true;
      element.close();
    };
  }, []);

  useGSAP(
    () => {
      if (!carrier.current) return;

      const { offsetWidth: width, offsetHeight: height } = carrier.current;
      // With room for a spread, shift right so the open cover fits beside the page.
      const spread = window.innerWidth > width * 2.2 ? width / 2 : 0;

      const tl = gsap
        .timeline({
          onReverseComplete: () => queueMicrotask(() => dialog.current?.close()),
        })
        .fromTo("[data-dim]", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
        .fromTo(
          carrier.current,
          {
            x: from.x + from.width / 2 - window.innerWidth / 2,
            y: from.y + from.height / 2 - window.innerHeight / 2,
            scale: from.height / height,
          },
          { x: 0, y: 0, scale: 1, duration: 0.95, ease: "power3.inOut" },
          0,
        )
        .to(book.current, { rotationY: -24, duration: 0.45, ease: "power1.out" }, 0)
        .to(book.current, { rotationY: 0, rotationX: 5, duration: 0.55, ease: "power2.inOut" }, 0.45)
        .to(carrier.current, { x: spread, duration: 0.9, ease: "power2.inOut" }, 0.95)
        .to("[data-cover]", { rotationY: -176, duration: 1, ease: "power2.inOut" }, 0.95)
        .from("[data-close]", { autoAlpha: 0, duration: 0.3 }, 1.6);

      // Cross off the written days one by one, as the cover clears the page.
      const slashes = gsap.utils.toArray("[data-slash]", dialog.current);
      if (slashes.length) {
        tl.from(
          slashes,
          {
            strokeDashoffset: 1.05,
            duration: 0.22,
            ease: "power1.in",
            stagger: { amount: Math.min(0.8, slashes.length * 0.1) },
          },
          1.55,
        );
      }

      if (!window.matchMedia(MOTION_OK).matches) tl.progress(1);
      timeline.current = tl;
    },
    { scope: dialog },
  );

  const close = () => {
    if (window.matchMedia(MOTION_OK).matches) timeline.current?.timeScale(1.4).reverse();
    else dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={`${month.name} ${year}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={(e) => {
        if (!hiding.current && !e.currentTarget.open) onClosed();
      }}
      tabIndex={-1}
      className="open-book-dialog m-0 h-dvh max-h-none w-screen max-w-none overflow-clip bg-transparent outline-none"
    >
      <div data-dim onClick={close} className="absolute inset-0 bg-[#0f1a5c]/92" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center [transform-style:preserve-3d]">
        <div ref={carrier} className="open-book pointer-events-auto">
          <Book ref={book} index={index} year={year} page={
              <MonthPage
                index={index}
                year={year}
                today={today}
                written={written}
                onOpenDay={(href) => startTurning(() => router.push(href))}
              />
            } />
        </div>
      </div>
      <button
        type="button"
        data-close
        onClick={close}
        className="absolute top-5 right-[4vw] cursor-pointer border-b-2 border-current py-1 text-lg font-medium text-[#e4e9ff] md:hover:text-white max-md:inset-x-0 max-md:top-auto max-md:bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] max-md:mx-auto max-md:w-fit max-md:rounded-[1.5rem_1.25rem_1.45rem_1.3rem] max-md:border-0 max-md:bg-[#e4e9ff] max-md:px-8 max-md:py-3.5 max-md:font-bold max-md:text-[#0f1a5c]"
      >
        Put it back
      </button>
      {turning && (
        <PageLoader label="Finding your page…" className="page-loader-enter absolute inset-0" />
      )}
    </dialog>
  );
}

function MonthPage({
  index,
  year,
  today,
  written,
  onOpenDay,
}: {
  index: number;
  year: number;
  today: Date;
  written: string[];
  onOpenDay: (href: string) => void;
}) {
  const days = new Date(year, index + 1, 0).getDate();
  // Weeks start on Monday.
  const offset = (new Date(year, index, 1).getDay() + 6) % 7;
  const prefix = toDateKey(new Date(year, index, 1)).slice(0, 8);
  const pages = new Set(written.filter((key) => key.startsWith(prefix)));

  return (
    <div className="flex h-full flex-col p-[8%]">
      <p className="font-hand text-[calc(var(--h)*0.125)] leading-none">{MONTHS[index].name}</p>
      <ol className="mt-[6%] grid grid-cols-7 text-center font-hand text-[calc(var(--h)*0.062)] leading-none">
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(year, index, i + 1);
          const key = toDateKey(date);
          const isToday = date.getTime() === today.getTime();
          const label = date.toLocaleDateString("en", { day: "numeric", month: "long" });
          return (
            <li key={key} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}>
              {date > today ? (
                <span className="grid h-[calc(var(--h)*0.09)] place-items-center text-ink/45">
                  {i + 1}
                </span>
              ) : (
                <Link
                  href={`/deardiary/${key}`}
                  onNavigate={(e) => {
                    // Take over so the loader shows from the moment of the click.
                    e.preventDefault();
                    onOpenDay(`/deardiary/${key}`);
                  }}
                  aria-label={pages.has(key) ? `${label}, written` : label}
                  aria-current={isToday ? "date" : undefined}
                  className={`relative grid h-[calc(var(--h)*0.09)] place-items-center rounded-[45%_55%_50%_50%] outline-offset-0 transition-colors hover:bg-ink-pale ${
                    isToday ? "text-red-text" : ""
                  }`}
                >
                  {i + 1}
                  {pages.has(key) && (
                    <svg
                      aria-hidden
                      viewBox="0 0 48 40"
                      fill="none"
                      className="pointer-events-none absolute inset-0 m-auto h-[92%] overflow-visible"
                    >
                      <path
                        data-slash
                        d={slashPath(index * 31 + i)}
                        pathLength={1}
                        strokeDasharray="1 2"
                        strokeWidth={3}
                        strokeLinecap="round"
                        // Today's number is already red.
                        className={isToday ? "stroke-ink" : "stroke-margin-red"}
                      />
                    </svg>
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-auto font-hand text-[calc(var(--h)*0.062)] leading-none">
        {pages.size === 0
          ? "Nothing written yet."
          : `${pages.size} ${pages.size === 1 ? "page" : "pages"} written.`}
      </p>
    </div>
  );
}
