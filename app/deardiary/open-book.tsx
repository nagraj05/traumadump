"use client";

import { gsap } from "../_lib/gsap";
import { Book } from "./book";
import { crossOff, MonthDialog, type OpenMonthProps } from "./month-dialog";

/** A book picked from the library: it flies up from its place and opens. */
export function OpenBook({ from, ...month }: OpenMonthProps) {
  const open = (dialog: HTMLElement) => {
    const find = gsap.utils.selector(dialog);
    const [carrier] = find(".open-book") as HTMLElement[];
    const [book] = find(".book") as HTMLElement[];
    const { offsetWidth: width, offsetHeight: height } = carrier;
    // With room for a spread, shift right so the open cover fits beside the page.
    const spread = window.innerWidth > width * 2.2 ? width / 2 : 0;

    const tl = gsap
      .timeline()
      .fromTo(find("[data-dim]"), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
      .fromTo(
        carrier,
        {
          x: from.x + from.width / 2 - window.innerWidth / 2,
          y: from.y + from.height / 2 - window.innerHeight / 2,
          scale: from.height / height,
        },
        { x: 0, y: 0, scale: 1, duration: 0.95, ease: "power3.inOut" },
        0,
      )
      .to(book, { rotationY: -24, duration: 0.45, ease: "power1.out" }, 0)
      .to(book, { rotationY: 0, rotationX: 5, duration: 0.55, ease: "power2.inOut" }, 0.45)
      .to(carrier, { x: spread, duration: 0.9, ease: "power2.inOut" }, 0.95)
      .to(find("[data-cover]"), { rotationY: -176, duration: 1, ease: "power2.inOut" }, 0.95);

    crossOff(tl, dialog, 1.55);
    return tl;
  };

  return (
    <MonthDialog {...month} open={open} closeLabel="Close the book">
      {(page) => (
        <div className="open-book pointer-events-auto">
          <Book index={month.index} year={month.year} page={page} />
        </div>
      )}
    </MonthDialog>
  );
}
