"use client";

import { useEffect, useRef } from "react";
import "./tips.css";

type Side = "top" | "bottom" | "left" | "right";

const DELAY = 350;
/** Moving on to the next button this soon shows its tip at once. */
const WARM = 400;
const GAP = 10;
const EDGE = 8;

/**
 * One tooltip for the whole diary. Give an element data-tip="Its name" and, if it has a
 * shortcut, data-tip-keys="Ctrl B". It appears below, or above in the lower half of the
 * window, unless the element or something around it sets data-tip-side.
 * Only for people who can see it: the element still needs a name of its own.
 */
export function Tips() {
  const tip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = tip.current;
    if (!element) return;
    const [label, keys] = element.querySelectorAll("span");
    let current: HTMLElement | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hiddenAt = -Infinity;

    const hide = () => {
      clearTimeout(timer);
      if (!element.matches(":popover-open")) return;
      element.hidePopover();
      hiddenAt = performance.now();
    };

    const show = (target: HTMLElement) => {
      // An open menu already says what its button is for.
      if (!target.isConnected || target.getAttribute("aria-expanded") === "true") return;

      label.textContent = target.dataset.tip ?? "";
      const shortcut = target.dataset.tipKeys ?? "";
      keys.textContent = /Mac/.test(navigator.platform)
        ? shortcut.replace("Ctrl", "⌘").replace("Shift", "⇧")
        : shortcut;
      keys.hidden = !shortcut;
      element.showPopover();

      const box = target.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = element;
      const pageWidth = document.documentElement.clientWidth;
      const side =
        (target.closest<HTMLElement>("[data-tip-side]")?.dataset.tipSide as Side | undefined) ??
        (box.top > window.innerHeight / 2 ? "top" : "bottom");
      const sideways = side === "left" || side === "right";
      const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };

      const wanted = {
        x: side === "left" ? box.left - GAP - width : side === "right" ? box.right + GAP : middle.x - width / 2,
        y: side === "top" ? box.top - GAP - height : side === "bottom" ? box.bottom + GAP : middle.y - height / 2,
      };
      const x = Math.max(EDGE, Math.min(wanted.x, pageWidth - width - EDGE));
      const y = Math.max(EDGE, Math.min(wanted.y, window.innerHeight - height - EDGE));

      element.dataset.side = side;
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      // The tail keeps pointing at the button when the edge of the window pushes the tip aside.
      element.style.setProperty("--tail", `${sideways ? middle.y - y : middle.x - x}px`);
    };

    const tipFor = (e: Event) =>
      e.target instanceof Element ? e.target.closest<HTMLElement>("[data-tip]") : null;

    const onOver = (e: PointerEvent) => {
      const target = tipFor(e);
      if (e.pointerType === "touch" || target === current) return;
      current = target;
      hide();
      if (!target) return;
      timer = setTimeout(() => show(target), performance.now() - hiddenAt < WARM ? 0 : DELAY);
    };
    const onFocus = (e: FocusEvent) => {
      const target = tipFor(e);
      if (!target || !(e.target as Element).matches(":focus-visible")) return;
      hide();
      show(target);
    };
    const onLeave = () => {
      current = null;
      hide();
    };

    const listeners = new AbortController();
    const { signal } = listeners;
    document.addEventListener("pointerover", onOver, { signal });
    document.documentElement.addEventListener("pointerleave", onLeave, { signal });
    document.addEventListener("focusin", onFocus, { signal });
    document.addEventListener("focusout", hide, { signal });
    document.addEventListener("pointerdown", hide, { signal });
    document.addEventListener("keydown", hide, { signal });
    document.addEventListener("scroll", hide, { signal, capture: true, passive: true });
    return () => {
      listeners.abort();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={tip} popover="manual" aria-hidden className="tip">
      <span className="tip-label" />
      <span className="tip-keys" hidden />
    </div>
  );
}
