"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Repeatable pseudo-random number in [0, 1). Integer maths only: Math.sin differs
 * in its last digits between server and browser, which breaks hydration.
 */
export function noise(seed: number) {
  let h = Math.imul(seed + 1, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}

export { gsap, useGSAP };
