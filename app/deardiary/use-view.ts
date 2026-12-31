import { useCallback, useEffect, useRef, type RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import type { Origins } from "./views";

const still = () => !window.matchMedia(MOTION_OK).matches;

/** Plays a view's entrance when it appears and whenever the year changes. */
export function useEntrance(
  root: RefObject<HTMLElement | null>,
  year: number | undefined,
  enter: (find: (selector: string) => Element[]) => void,
) {
  useGSAP(
    () => {
      if (!year || !root.current) return;
      const find = gsap.utils.selector(root.current);
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.set(find("[data-intro]"), { visibility: "visible" });
        enter(find);
      });
    },
    { scope: root, dependencies: [year], revertOnUpdate: true },
  );
}

/** Lets a month react when it is pointed at, or reached with the keyboard. */
export function useNudge(nudge: (find: (selector: string) => Element[]) => gsap.core.Animation | undefined) {
  const running = useRef(new Set<gsap.core.Animation>());
  useEffect(() => {
    const all = running.current;
    return () => {
      all.forEach((animation) => animation.revert());
      all.clear();
    };
  }, []);

  const play = useCallback(
    (month: Element) => {
      if (still()) return;
      const animation = nudge(gsap.utils.selector(month));
      if (!animation) return;
      running.current.add(animation);
      animation.eventCallback("onComplete", () => running.current.delete(animation));
    },
    [nudge],
  );

  return {
    // Opening a month: whatever it was doing is over, so the two don't compete.
    onPointerDown: () => {
      running.current.forEach((animation) => animation.progress(1));
    },
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") play(e.currentTarget);
    },
    onFocus: (e: React.FocusEvent) => {
      if (e.currentTarget.matches(":focus-visible")) play(e.currentTarget);
    },
  };
}

/** How far each day's drawing is from where that day was in the last view, in SVG units. */
export function distances(days: Element[], origins: Origins) {
  const from = origins.current;
  if (!from) return null;
  return days.map((day) => {
    const origin = from((day as SVGElement).dataset.day!);
    if (!origin) return { x: 0, y: 0 };
    const box = day.getBoundingClientRect();
    const svg = (day as SVGGElement).ownerSVGElement!;
    const unit = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width;
    return {
      x: (origin.x - box.x - box.width / 2) * unit,
      y: (origin.y - box.y - box.height / 2) * unit,
    };
  });
}
