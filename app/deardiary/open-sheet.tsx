"use client";

import { gsap } from "../_lib/gsap";
import { crossOff, MonthDialog, type OpenMonthProps } from "./month-dialog";
import { PaperBall } from "./view-pile";

/**
 * A month on a loose sheet: it leaves its place in the view and becomes a page on the way.
 * Only position, size and opacity move, which the browser can do without repainting.
 */
export function OpenSheet({
  from,
  shape,
  ...month
}: OpenMonthProps & { shape: "pile" | "line" | "stars" }) {
  const open = (dialog: HTMLElement) => {
    const find = gsap.utils.selector(dialog);
    const [sheet] = find(".open-sheet") as HTMLElement[];
    const start = {
      x: from.x + from.width / 2 - window.innerWidth / 2,
      y: from.y + from.height / 2 - window.innerHeight / 2,
    };

    const tl = gsap
      .timeline()
      .fromTo(find("[data-dim]"), { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "none" }, 0);

    if (shape === "line") {
      // A stretch of the line opens up into a page.
      tl.fromTo(
        sheet,
        { ...start, scaleX: from.width / sheet.offsetWidth, scaleY: 0.008 },
        { x: 0, scaleX: 1, duration: 0.75, ease: "power3.inOut" },
        0,
      )
        .to(sheet, { y: 0, scaleY: 1, duration: 0.75, ease: "power3.inOut" }, 0.08)
        .fromTo(find("[data-page]"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.55);
    } else {
      const [token] = find("[data-token]") as HTMLElement[];
      const small = shape === "pile" ? from.width / token.clientWidth : 0.06;
      tl.fromTo(
        sheet,
        { ...start, scale: small },
        { x: 0, y: 0, scale: 1, duration: 0.85, ease: "power3.inOut" },
        0,
      )
        .fromTo(
          token,
          { rotation: 0 },
          { rotation: 200, duration: 0.7, ease: "power1.inOut" },
          0,
        )
        // The page starts out hidden behind the ball or star, and grows from there.
        .fromTo(find("[data-paper]"), { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.3)
        .fromTo(
          find("[data-paper]"),
          { scale: shape === "pile" ? 0.3 : 0.12, rotation: -60 },
          { scale: 1, rotation: 0, duration: 0.62, ease: "power2.inOut" },
          0.3,
        )
        .fromTo(token, { opacity: 1 }, { opacity: 0, duration: 0.2, ease: "none" }, 0.5);
    }

    crossOff(tl, dialog, 0.85);
    return tl;
  };

  return (
    <MonthDialog {...month} open={open} closeLabel="Close the month">
      {(page) => (
        <div className="open-sheet pointer-events-auto">
          <div data-paper className="sheet-paper">
            {shape === "pile" && <Creases />}
            <div data-page className="relative h-full">
              {page}
            </div>
          </div>
          {shape !== "line" && (
            <svg data-token aria-hidden viewBox="0 0 100 100" className="sheet-token">
              {shape === "pile" ? (
                <PaperBall x={50} y={50} r={46} seed={5} />
              ) : (
                <path d="M50 0Q55 45 100 50Q55 55 50 100Q45 55 0 50Q45 45 50 0Z" fill="#fff0c2" />
              )}
            </svg>
          )}
        </div>
      )}
    </MonthDialog>
  );
}

/** What stays behind in paper that has been a ball. */
function Creases() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 72 100"
      fill="none"
      className="pointer-events-none absolute inset-0 size-full opacity-16"
    >
      <path d="M0 0H26L18 30L0 22Z M72 40L50 34L38 58L72 66Z M18 30L38 58L14 78L0 60Z" fill="#8795cf" opacity={0.5} />
      <path
        d="M0 22L18 30L26 0M18 30L50 34L72 14M50 34L38 58L14 78L0 60M18 30L38 58L72 66M14 78L24 100M38 58L52 82L72 90M52 82L44 100M50 34L72 40"
        stroke="#6a7bc4"
        strokeWidth={0.7}
      />
    </svg>
  );
}
