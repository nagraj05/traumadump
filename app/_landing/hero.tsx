"use client";

import { useRef, type MouseEvent } from "react";
import { gsap, MOTION_OK, useGSAP } from "../_lib/gsap";
import { SignIn } from "./sign-in";

const UPRIGHT = [..."trauma"];
const FALLEN = [
  { letter: "d", rest: "rotate(-9deg) translateY(4%)" },
  { letter: "u", rest: "rotate(6deg) translateY(7%)" },
  { letter: "m", rest: "rotate(-5deg) translateY(5%)" },
  { letter: "p", rest: "rotate(15deg) translateY(2%)" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .set("[data-intro]", { visibility: "visible" })
          .from("[data-upright]", { yPercent: 115, duration: 0.9, stagger: 0.05 })
          .from(
            "[data-drop]",
            {
              y: () => -window.innerHeight,
              rotation: (i: number) => [-70, 50, -35, 95][i],
              duration: 1.25,
              ease: "bounce.out",
              stagger: 0.13,
            },
            "-=0.45",
          )
          .from("[data-line]", { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, "-=0.5");

        // Scrolling knocks the letters loose again.
        gsap.to("[data-fallen]", {
          y: (i: number) => window.innerHeight * [0.5, 0.3, 0.62, 0.4][i],
          rotation: (i: number) => [-50, 38, -28, 80][i],
          ease: "power1.in",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      });
    },
    { scope: root },
  );

  const goToToday = contextSafe((event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!window.matchMedia(MOTION_OK).matches) return;
    event.preventDefault();
    gsap.to(window, {
      scrollTo: { y: "#today", autoKill: true },
      duration: 4,
      ease: "power2.inOut",
      onComplete: () =>
        document.getElementById("today")?.focus({ preventScroll: true }),
    });
  });

  return (
    <section
      ref={root}
      className="relative z-10 flex min-h-svh flex-col justify-between bg-ink px-[4vw] pt-[max(2rem,5vh)] pb-[max(3rem,9vh)] text-ink-pale"
    >
      <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-baseline sm:justify-between">
        <p
          data-intro
          data-line
          className="max-w-[17ch] text-3xl leading-[1.1] font-medium tracking-tight text-balance sm:text-5xl"
        >
          A diary with one reader. Me.
        </p>
        <div className="flex items-center gap-7">
        <a
          data-intro
          data-line
          href="#today"
          onClick={goToToday}
          className="border-b-2 border-current py-2 text-lg font-medium transition-colors hover:text-white sm:text-xl"
        >
          Go to today
        </a>
          <SignIn
            data-intro
            data-line
            className="cursor-pointer bg-ink-pale px-6 py-3 text-lg font-bold text-ink transition-colors hover:bg-white sm:text-xl"
          >
            Sign in
          </SignIn>
        </div>
      </div>

      <h1
        aria-label="traumadump"
        className="text-[29vw] leading-[0.82] font-bold tracking-[-0.055em] whitespace-nowrap sm:text-[17.4vw]"
      >
        <span aria-hidden className="inline-block overflow-clip pt-[0.1em] pb-[0.06em]">
          {UPRIGHT.map((letter, i) => (
            <span key={i} data-intro data-upright className="inline-block">
              {letter}
            </span>
          ))}
        </span>
        <br aria-hidden className="sm:hidden" />
        <span aria-hidden className="inline-block pb-[0.06em]">
          {FALLEN.map(({ letter, rest }) => (
            // The drop stays outside the tilt so letters fall straight down.
            <span key={letter} data-intro data-drop className="inline-block">
              <span data-fallen className="inline-block" style={{ transform: rest }}>
                {letter}
              </span>
            </span>
          ))}
        </span>
      </h1>
    </section>
  );
}
