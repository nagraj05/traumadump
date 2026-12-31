"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useTransition, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { MonthPage } from "./month-page";
import { MONTHS } from "./months";
import { PageLoader } from "./page-loader";

export type OpenMonthProps = {
  index: number;
  year: number;
  /** Where it was picked up. */
  from: DOMRect;
  today: Date;
  written: string[];
  onClosed: () => void;
};

/** Crosses off the written days one by one, once the page is in sight. */
export function crossOff(tl: gsap.core.Timeline, dialog: HTMLElement, at: number) {
  const slashes = gsap.utils.toArray("[data-slash]", dialog);
  if (!slashes.length) return;
  tl.from(
    slashes,
    {
      strokeDashoffset: 1.05,
      duration: 0.22,
      ease: "power1.in",
      stagger: { amount: Math.min(0.8, slashes.length * 0.1) },
    },
    at,
  );
}

/** Holds a month that is open in front of the view. Closing plays the opening backwards. */
export function MonthDialog({
  index,
  year,
  today,
  written,
  onClosed,
  open,
  closeLabel,
  children,
}: Omit<OpenMonthProps, "from"> & {
  open: (dialog: HTMLElement) => gsap.core.Timeline;
  closeLabel: string;
  children: (page: ReactNode) => ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const timeline = useRef<gsap.core.Timeline>(null);
  const hiding = useRef(false);
  const router = useRouter();
  const [turning, startTurning] = useTransition();

  // Opening and closing the dialog moves focus and so runs other components' handlers.
  // If one of those used GSAP inside this month's context, closing it would revert
  // it too. So both happen outside it: here, and in a microtask on the way out.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    hiding.current = false;
    if (!element.open) element.showModal();
    element.focus();
    // Opening a day hides this page but keeps its state (React Activity). The modal
    // has to go or it would block the day's page; coming back opens the month again.
    return () => {
      hiding.current = true;
      element.close();
    };
  }, []);

  useGSAP(
    () => {
      if (!dialog.current) return;
      const tl = open(dialog.current);
      tl.eventCallback("onReverseComplete", () => queueMicrotask(() => dialog.current?.close()));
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
      aria-label={`${MONTHS[index].name} ${year}`}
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
      <div data-dim onClick={close} className="absolute inset-0 cursor-pointer bg-[#0f1a5c]/92" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center [transform-style:preserve-3d]">
        {children(
          <MonthPage
            index={index}
            year={year}
            today={today}
            written={written}
            onOpenDay={(href) => startTurning(() => router.push(href))}
          />,
        )}
      </div>
      {/* Tapping beside the month or pressing Escape closes it. A screen reader can't find
          "beside", so it gets a button. */}
      <button type="button" tabIndex={-1} onClick={close} className="sr-only">
        {closeLabel}
      </button>
      {turning && (
        <PageLoader label="Finding your page…" className="page-loader-enter absolute inset-0" />
      )}
    </dialog>
  );
}
