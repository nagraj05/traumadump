"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "../../_lib/gsap";
import { noise } from "../../_lib/noise";

/** Finds every word on the first screen, and the height where the unseen rest begins. */
function wordsOnScreen(page: HTMLElement) {
  const words: { text: string; box: DOMRect; from: HTMLElement }[] = [];
  let restBelow = Infinity;
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    for (const match of node.data.matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const box = range.getClientRects()[0];
      if (!box) continue;
      if (box.top > window.innerHeight) {
        restBelow = Math.min(restBelow, box.top);
        return { words, restBelow };
      }
      words.push({ text: match[0], box, from: node.parentElement! });
    }
  }
  return { words, restBelow };
}

/** A copy of one word that looks just like the original, wherever it is put. */
function copyWord(text: string, box: DOMRect, from: HTMLElement) {
  const style = getComputedStyle(from);
  const marker = from.closest("mark");
  const copy = document.createElement("span");
  copy.textContent = text;
  copy.style.cssText =
    "position:absolute;white-space:pre;opacity:0;border-radius:0.35em 0.15em 0.4em 0.1em";
  copy.style.lineHeight = `${box.height}px`;
  copy.style.fontFamily = style.fontFamily;
  copy.style.fontSize = style.fontSize;
  copy.style.fontWeight = style.fontWeight;
  copy.style.fontStyle = style.fontStyle;
  copy.style.color = style.color;
  if (marker) copy.style.backgroundColor = getComputedStyle(marker).backgroundColor;
  copy.style.textDecorationLine = [from.closest("u") && "underline", from.closest("s") && "line-through"]
    .filter(Boolean)
    .join(" ");
  return copy;
}

/**
 * Hides a page's words behind scattered copies, then brings the copies to their lines.
 * The page itself is only covered, never changed. Sits next to the .entry-body it covers.
 */
export function ScatteredWords({
  settling,
  onSettle,
  onSettled,
}: {
  settling: boolean;
  /** Someone asked for the words to be put in order. */
  onSettle: () => void;
  onSettled: () => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const rest = useRef(Infinity);

  const { contextSafe } = useGSAP({ scope: layer });

  useEffect(() => {
    const element = layer.current;
    const body = element?.previousElementSibling as HTMLElement | null;
    if (!element || !body) return;
    let gone = false;
    let width = 0;

    const scatter = contextSafe(() => {
      width = window.innerWidth;
      body.style.opacity = "";
      body.style.clipPath = "";
      const { words, restBelow } = wordsOnScreen(body);
      const origin = element.getBoundingClientRect();
      rest.current = restBelow - origin.top;

      const copies = words.map(({ text, box, from }) => {
        const copy = copyWord(text, box, from);
        copy.style.left = `${box.left - origin.left}px`;
        copy.style.top = `${box.top - origin.top}px`;
        return copy;
      });
      gsap.killTweensOf(element.children);
      element.replaceChildren(...copies);

      // Spread over a grid as wide and tall as the free part of the window.
      const top = 80;
      const height = window.innerHeight - top - 130;
      const columns = Math.max(2, Math.ceil(Math.sqrt((copies.length * width) / height / 2)));
      const rows = Math.ceil(copies.length / columns);
      const order = gsap.utils.shuffle(copies.map((_, i) => i));
      copies.forEach((copy, i) => {
        const { box } = words[i];
        const cell = order[i];
        const x = (((cell % columns) + noise(i) * 0.6) / columns) * width;
        const y = top + ((Math.floor(cell / columns) + noise(i + 500) * 0.7) / rows) * height;
        gsap.set(copy, {
          x: Math.max(8, Math.min(x, width - box.width - 16)) - box.left,
          y: y - box.top,
          rotation: (noise(i + 1000) - 0.5) * 90,
          scale: 0.6 + noise(i + 1500) * 0.7,
        });
      });
      gsap.to(copies, { opacity: 1, duration: 0.5, stagger: { amount: 0.4, from: "random" } });
    });

    // The words are measured, so their fonts have to be there first.
    void body.offsetHeight;
    const frame = requestAnimationFrame(() => {
      void document.fonts.ready.then(() => {
        if (!gone) scatter();
      });
    });
    const onResize = () => {
      // Phones change the height as their toolbars slide; only a new width moves the words.
      if (window.innerWidth !== width) scatter();
    };
    window.addEventListener("resize", onResize);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      element.replaceChildren();
    };
  }, [contextSafe]);

  // Not only the button: scrolling or any key that types will do.
  useEffect(() => {
    if (settling) return;
    if (!window.matchMedia(MOTION_OK).matches) {
      onSettled();
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      const onControl = e.target instanceof Element && e.target.closest("a, button, dialog");
      if (onControl || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Tab" || e.key === "Shift") return;
      e.preventDefault();
      onSettle();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onSettle, { passive: true });
    window.addEventListener("touchmove", onSettle, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onSettle);
      window.removeEventListener("touchmove", onSettle);
    };
  }, [settling, onSettle, onSettled]);

  useGSAP(
    () => {
      const element = layer.current;
      const body = element?.previousElementSibling as HTMLElement | null;
      if (!settling || !element || !body) return;
      const timeline = gsap.timeline({
        onComplete: () => {
          // Show the real page in the same frame, right under its copies.
          body.style.clipPath = "";
          body.style.opacity = "1";
          onSettled();
        },
      });
      if (element.children.length) {
        timeline.to(element.children, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.95,
          ease: "power3.inOut",
          overwrite: true,
          stagger: { amount: 0.65 },
        });
      }
      if (rest.current < Infinity) {
        // What was below the screen had no copies, so it simply fades in.
        gsap.set(body, { clipPath: `inset(${rest.current}px -100vw -100vh -100vw)` });
        timeline.fromTo(body, { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.5);
      }
    },
    { dependencies: [settling] },
  );

  return (
    <>
      <div ref={layer} aria-hidden className="entry-body pointer-events-none absolute inset-0" />
      {/* A tap anywhere on the page does it too. */}
      <div aria-hidden onClick={onSettle} className="fixed inset-0 z-[5] cursor-pointer" />
    </>
  );
}
