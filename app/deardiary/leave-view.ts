import { gsap } from "../_lib/gsap";
import { noise } from "../_lib/noise";
import type { Origins, View } from "./views";

/** Remembers where every written day is now, for the next view to start from. */
export function rememberDays(stage: HTMLElement): Origins["current"] {
  const middle = (element: Element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  };
  const days = new Map(
    [...stage.querySelectorAll<SVGElement>("[data-day]")].map((e) => [e.dataset.day, middle(e)]),
  );
  // Books don't show single days: those come out of their month.
  const months = [...stage.querySelectorAll("[data-month]")].map(middle);
  return (day) => days.get(day) ?? months[Number(day.slice(5, 7)) - 1];
}

/** Clears a view off the desk. */
export function leaveView(stage: HTMLElement, from: View, to: View) {
  const find = gsap.utils.selector(stage);
  const tl = gsap.timeline();
  const fade = (selector: string) => {
    const parts = find(selector);
    if (parts.length) tl.to(parts, { opacity: 0, duration: 0.3, overwrite: true }, 0);
  };
  fade("[data-label], [data-floor], [data-dark], [data-bond], [data-pen]");

  // The next view picks its days up from where these leave them.
  const carriedOver = to === "pile" || to === "stars";
  const days = find("[data-day]");

  if (from === "books") {
    tl.to(
      find("[data-month]"),
      {
        y: 50,
        scale: 0.7,
        rotation: (i) => (noise(i) - 0.5) * 24,
        opacity: 0,
        duration: 0.5,
        ease: "power2.in",
        stagger: { amount: 0.25, from: "random" },
        overwrite: true,
      },
      0,
    );
  } else if (from === "line") {
    // The pen line runs off the far end.
    const ink = find("[data-ink]");
    if (ink.length) {
      tl.to(
        ink,
        { strokeDashoffset: -1.002, duration: 0.75, ease: "power2.inOut", stagger: 0.02, overwrite: true },
        0,
      );
    }
  } else if (days.length && !carriedOver) {
    tl.to(
      days,
      {
        y: from === "pile" ? "-=140" : "+=30",
        x: (i) => `+=${(noise(i) - 0.5) * 60}`,
        rotation: (i) => (noise(i + 9) - 0.5) * 360,
        scale: from === "pile" ? 0.6 : 0,
        opacity: 0,
        transformOrigin: "50% 50%",
        duration: 0.55,
        ease: "power2.in",
        stagger: { amount: 0.3, from: "random" },
        overwrite: true,
      },
      0,
    );
  }
  return tl;
}
