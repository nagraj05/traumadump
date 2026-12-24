"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useTransition } from "react";
import { toDateKey } from "../_lib/dates";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { Book } from "./book";
import { MONTHS } from "./months";
import { PageLoader } from "./page-loader";

/** A book taken off the shelf: it flies from its slot, turns, and opens. */
export function OpenBook({
  index,
  from,
  today,
  written,
  onClosed,
}: {
  index: number;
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

  // Opening and closing the dialog moves focus, which runs the shelf's own GSAP
  // handlers. Inside this book's GSAP context (setup or callbacks) that would nest
  // the shelf's context in ours, and closing the book would revert the whole shelf.
  // So both happen outside it: here, and in a microtask on the way out.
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
            z: -width / 2,
            scale: from.height / height,
          },
          { x: 0, y: 0, z: 0, scale: 1, duration: 0.95, ease: "power3.inOut" },
          0,
        )
        .fromTo(
          book.current,
          { rotationY: 90, rotationX: 0 },
          { rotationY: 0, rotationX: 5, duration: 0.95, ease: "power2.inOut" },
          0.1,
        )
        .to(carrier.current, { x: spread, duration: 0.9, ease: "power2.inOut" }, 0.95)
        .to("[data-cover]", { rotationY: -176, duration: 1, ease: "power2.inOut" }, 0.95)
        .from("[data-close]", { autoAlpha: 0, duration: 0.3 }, 1.6);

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
      aria-label={`${month.name} ${today.getFullYear()}`}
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
          <Book ref={book} month={month} page={
              <MonthPage
                index={index}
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
        className="absolute top-5 right-[4vw] cursor-pointer border-b-2 border-current py-1 text-lg font-medium text-ink-pale hover:text-white"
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
  today,
  written,
  onOpenDay,
}: {
  index: number;
  today: Date;
  written: string[];
  onOpenDay: (href: string) => void;
}) {
  const year = today.getFullYear();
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
                  className={`grid h-[calc(var(--h)*0.09)] place-items-center rounded-[45%_55%_50%_50%] outline-offset-0 transition-colors ${
                    pages.has(key) ? "bg-[#ffe46b] hover:bg-[#ffd426]" : "hover:bg-ink-pale"
                  } ${isToday ? "text-[#c9252b]" : ""}`}
                >
                  {i + 1}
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
