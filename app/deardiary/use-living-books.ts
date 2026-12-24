import type { RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { coverAct } from "./cover-art";

/**
 * Brings the library to life: the books pop up, each cover plays its act once, and from
 * then on they take turns. The one under the pointer tilts with it and keeps playing.
 */
export function useLivingBooks(root: RefObject<HTMLElement | null>, year: number | undefined) {
  useGSAP(
    () => {
      if (!year) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline()
          .set("[data-intro]", { visibility: "visible" })
          .from("[data-intro]", {
            rotationX: -85,
            y: 30,
            opacity: 0,
            transformPerspective: 900,
            transformOrigin: "50% 100%",
            duration: 0.85,
            ease: "back.out(1.7)",
            stagger: 0.045,
            clearProps: "transform,transformOrigin,opacity",
          });

        const buttons = gsap.utils
          .toArray<HTMLButtonElement>(".cover-button", root.current)
          .filter((button) => !button.disabled);
        const books = buttons.map(bringToLife);

        books.forEach((book, i) => gsap.delayedCall(0.7 + i * 0.12, book.play));

        const turns = gsap.utils.shuffle([...books]);
        let turn = 0;
        gsap.to({}, {
          delay: 5,
          duration: 1.7,
          repeat: -1,
          onRepeat: () => {
            // Nobody is looking at the shelf while a book is open.
            if (!document.querySelector("dialog[open]")) turns[turn++ % turns.length]?.play();
          },
        });

        return () => books.forEach((book) => book.forget());
      });
    },
    { scope: root, dependencies: [year], revertOnUpdate: true },
  );
}

function bringToLife(button: HTMLButtonElement) {
  const find = (selector: string) => button.querySelector(selector)!;
  const book = find(".book");
  const act = coverAct(find("[data-art]"));
  let held = false;
  act.eventCallback("onComplete", () => {
    if (held) act.restart();
  });

  const glide = { duration: 0.45, ease: "power3" };
  const turnX = gsap.quickTo(book, "rotationX", glide);
  const turnY = gsap.quickTo(book, "rotationY", glide);
  const lift = gsap.quickTo(book, "yPercent", glide);
  const cover = gsap.quickTo(find("[data-cover]"), "rotationY", { duration: 0.6, ease: "power3" });
  const farX = gsap.quickTo(find("[data-far]"), "x", glide);
  const farY = gsap.quickTo(find("[data-far]"), "y", glide);
  const nearX = gsap.quickTo(find("[data-near]"), "x", glide);
  const nearY = gsap.quickTo(find("[data-near]"), "y", glide);

  /** x and y run from -0.5 to 0.5 across the cover. */
  const lean = (x: number, y: number) => {
    turnX(y * -22);
    turnY(-14 + x * 26);
    farX(x * 5);
    farY(y * 5);
    nearX(x * -4);
    nearY(y * -4);
  };
  const play = () => {
    if (!act.isActive()) act.restart();
  };
  const pickUp = () => {
    held = true;
    lift(-5);
    cover(-16);
    play();
  };
  const putDown = () => {
    held = false;
    for (const move of [turnX, turnY, lift, cover, farX, farY, nearX, nearY]) move(0);
  };

  const events = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
  ) => button.addEventListener(type, listener, { signal: events.signal });

  on("pointerenter", (e) => {
    if (e.pointerType === "mouse") pickUp();
  });
  on("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    // The button never moves, so the tilt can't chase itself.
    const box = button.getBoundingClientRect();
    lean((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
  });
  on("pointerleave", putDown);
  on("focus", () => {
    if (!button.matches(":focus-visible")) return;
    pickUp();
    lean(0, 0);
  });
  on("blur", putDown);
  on("click", putDown);

  return { play, forget: () => events.abort() };
}
