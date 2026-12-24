import type { ReactNode } from "react";
import { gsap } from "../_lib/gsap";

// The picture on each month's cover, on a 72 x 100 grid (the shape of the cover), and the
// little act it puts on. An act starts and ends on the still picture, so it can be played
// once, looped, or left out. The top 28 units belong to the month's name.
//
// [data-far] and [data-near] slide against each other as the book tilts, so acts move what
// is inside those groups and never the groups themselves.

type Act = (tl: gsap.core.Timeline, find: (part: string) => Element[]) => void;

/** Falls (or floats, if dy is negative) out of sight, then in again from the other side. */
function drift(
  tl: gsap.core.Timeline,
  parts: Element[],
  { dx = 0, dy, spin = 0, duration = 3 }: { dx?: number; dy: number; spin?: number; duration?: number },
) {
  parts.forEach((part, i) => {
    const at = (i % 5) * 0.12;
    const half = (duration - 0.5) / 2;
    tl.to(part, { x: dx, y: dy, rotation: spin, opacity: 0, transformOrigin: "50% 50%", duration: half, ease: "power1.in" }, at)
      .set(part, { x: -dx, y: -dy, rotation: -spin }, at + half)
      .to(part, { x: 0, y: 0, rotation: 0, opacity: 1, duration: half, ease: "power1.out" }, at + half);
  });
}

const HEART =
  "M0 22C-20 8 -26 -2 -24 -11C-21 -23 -7 -25 0 -13C7 -25 21 -23 24 -11C26 -2 20 8 0 22Z";
const LEAF = "M-15 15C-18 -4 -6 -16 17 -16C18 6 5 18 -15 15Z";
const BAT =
  "M0 0C-2 -3 -6 -4 -9 -2C-7 -1 -6 1 -5 2C-3 1 -1 2 0 3C1 2 3 1 5 2C6 1 7 -1 9 -2C6 -4 2 -3 0 0Z";
const wave = (y: number) => `M-30 ${y}q6 -6 12 0${"t12 0".repeat(11)}V110H-30Z`;
const turns = (count: number) => Array.from({ length: count }, (_, i) => (i * 360) / count);

const SCENES: { art: ReactNode; act: Act }[] = [
  // January: a snowflake too big for the cover
  {
    art: (
      <>
        <g data-far fill="#93a8ff">
          {[[14, 40, 2], [27, 33, 1.4], [62, 36, 2.2], [13, 62, 1.5], [18, 86, 2.4], [45, 32, 1.6], [66, 92, 1.6]].map(
            ([x, y, r]) => (
              <circle key={`${x} ${y}`} data-part="snow" cx={x} cy={y} r={r} />
            ),
          )}
        </g>
        <g data-near>
          <g transform="translate(45 70)">
            <g data-part="flake" stroke="#2135b8" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
              {turns(6).map((turn) => (
                <path key={turn} transform={`rotate(${turn})`} d="M0 0V-31 M-7 -29L0 -22L7 -29 M-6 -18L0 -12L6 -18" />
              ))}
            </g>
          </g>
        </g>
      </>
    ),
    act: (tl, find) => {
      // A sixth of a turn looks the same as none.
      tl.to(find("flake"), { rotation: 120, svgOrigin: "0 0", duration: 3.2, ease: "back.inOut(1.4)" }, 0);
      drift(tl, find("snow"), { dx: 4, dy: 22, duration: 3 });
    },
  },
  // February: a heart inside a heart inside a heart
  {
    art: (
      <>
        <g data-far fill="#ff9fb4">
          {[[14, 44, 0.16], [62, 36, 0.2], [13, 88, 0.2]].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
              <path data-part="small" d={HEART} />
            </g>
          ))}
        </g>
        <g data-near>
          {[[1.3, "#b3202c"], [0.98, "#ff7d97"], [0.66, "#ffd3dc"], [0.34, "#e5484d"]].map(([scale, fill]) => (
            <g key={fill} transform={`translate(40 67) scale(${scale})`}>
              <path data-part="heart" d={HEART} fill={String(fill)} />
            </g>
          ))}
        </g>
      </>
    ),
    act: (tl, find) => {
      const hearts = find("heart").reverse();
      for (const at of [0, 0.42, 1.5, 1.92]) {
        tl.to(hearts, { scale: 1.13, svgOrigin: "0 0", duration: 0.14, ease: "power2.out", stagger: 0.05 }, at);
        tl.to(hearts, { scale: 1, duration: 0.26, ease: "power1.inOut", stagger: 0.05 }, at + 0.15);
      }
      drift(tl, find("small"), { dy: -60, duration: 2.6 });
    },
  },
  // March: a sprout, and the worm who lives under it
  {
    art: (
      <>
        <g data-far>
          <circle data-part="sun" cx={21} cy={39} r={6} fill="#ffe27a" />
          <path data-part="worm" d="M17 92V80C17 74 25 74 25 80V92Z" fill="#ffb3c7" />
          <path data-part="worm" d="M19.500 79.500V80 M22.500 79.500V80" stroke="#0b3d2b" strokeWidth={1.4} strokeLinecap="round" />
        </g>
        <g data-near>
          <g data-part="stem">
            <path d="M42 88C41 76 43 66 42 52" stroke="#0b3d2b" strokeWidth={3.4} strokeLinecap="round" />
            <path data-part="left" d="M42 68C26 70 18 61 18 48C33 47 42 55 42 68Z" fill="#d6f58a" />
            <path data-part="right" d="M42 57C41 42 49 33 65 34C66 49 58 58 42 57Z" fill="#f1ffc4" />
          </g>
          <path d="M-6 87C16 77 52 78 78 88V106H-6Z" fill="#0b3d2b" />
        </g>
      </>
    ),
    act: (tl, find) => {
      const left = { svgOrigin: "42 68" };
      const right = { svgOrigin: "42 57" };
      tl.to(find("left"), { ...left, scale: 0, duration: 0.3, ease: "power2.in" }, 0)
        .to(find("right"), { ...right, scale: 0, duration: 0.3, ease: "power2.in" }, 0.06)
        .to(find("stem"), { svgOrigin: "42 88", scaleY: 0, duration: 0.4, ease: "power2.in" }, 0.2)
        .to(find("stem"), { scaleY: 1, duration: 0.9, ease: "back.out(1.6)" }, 0.85)
        .to(find("left"), { scale: 1, duration: 1.1, ease: "elastic.out(1, 0.5)" }, 1.25)
        .to(find("right"), { scale: 1, duration: 1.1, ease: "elastic.out(1, 0.5)" }, 1.45)
        .to(find("worm"), { y: 12, duration: 0.25, ease: "power2.in" }, 0)
        .to(find("worm"), { y: -4, duration: 0.5, ease: "back.out(2)" }, 1.9)
        .to(find("worm"), { y: 0, duration: 0.4, ease: "power1.inOut" }, 2.6)
        .to(find("sun"), { scale: 1.25, svgOrigin: "21 39", duration: 0.7, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.8);
    },
  },
  // April: an umbrella in a downpour
  {
    art: (
      <>
        <g data-far stroke="#93a8ff" strokeWidth={1.8} strokeLinecap="round">
          {[[15, 36], [28, 31], [47, 30], [61, 35], [69, 48], [13, 58], [15, 78], [55, 72], [66, 80], [50, 88], [24, 72]].map(
            ([x, y]) => (
              <path key={`${x} ${y}`} data-part="rain" d={`M${x} ${y}l-2 7`} />
            ),
          )}
        </g>
        <g data-near>
          <g data-part="umbrella" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 58V84C40 93 28 93 28 85" stroke="#eef1fb" strokeWidth={3} />
            <path d="M40 40V33" stroke="#eef1fb" strokeWidth={3} />
            <path d="M12 64C13 47 25 38 40 38C55 38 67 47 68 64C63 58 54 58 50 64C46 58 34 58 30 64C26 58 17 58 12 64Z" fill="#ffd05c" />
            <path d="M30 64C30 52 34 42 40 38C46 42 50 52 50 64C46 58 34 58 30 64Z" fill="#e5484d" />
          </g>
          <path data-part="puddle" d="M12 97C24 93 56 93 68 97" stroke="#93a8ff" strokeWidth={2} strokeLinecap="round" />
        </g>
      </>
    ),
    act: (tl, find) => {
      const rain = find("rain");
      for (const at of [0, 0.75, 1.5, 2.25]) {
        rain.forEach((drop, i) => {
          const start = at + (i % 4) * 0.06;
          tl.to(drop, { x: -7, y: 24, opacity: 0, duration: 0.3, ease: "none" }, start)
            .set(drop, { x: 6, y: -21 }, start + 0.3)
            .to(drop, { x: 0, y: 0, opacity: 1, duration: 0.25, ease: "none" }, start + 0.3);
        });
      }
      tl.to(find("umbrella"), { svgOrigin: "34 88", keyframes: { rotation: [0, -13, 9, -5, 0] }, duration: 3, ease: "sine.inOut" }, 0)
        .to(find("puddle"), { svgOrigin: "40 96", scaleX: 0.7, duration: 0.375, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
    },
  },
  // May: a flower with a face, and a bee
  {
    art: (
      <>
        <g data-far>
          <g data-part="bee">
            <ellipse data-part="wing" cx={16} cy={37} rx={2.6} ry={4} fill="#fff" />
            <ellipse cx={17} cy={42} rx={5.4} ry={3.8} fill="#0f1a5c" />
            <path d="M15.500 39V45 M19 39V45" stroke="#fff" strokeWidth={1.4} />
          </g>
        </g>
        <g data-near>
          <g transform="translate(43 69)">
            <g data-part="petals" fill="#e5484d">
              {turns(8).map((turn) => (
                <g key={turn} transform={`rotate(${turn})`}>
                  <ellipse data-part="petal" cy={-20} rx={8.4} ry={12.5} />
                </g>
              ))}
            </g>
            <circle r={12} fill="#0f1a5c" />
            <path data-part="eyes" d="M-4 -3V-2 M4 -3V-2" stroke="#ffd05c" strokeWidth={2.6} strokeLinecap="round" />
            <path d="M-5 2.500C-3 6.500 3 6.500 5 2.500" stroke="#ffd05c" strokeWidth={2} strokeLinecap="round" />
          </g>
        </g>
      </>
    ),
    act: (tl, find) => {
      tl.to(find("petal"), { scale: 0.35, svgOrigin: "0 0", duration: 0.35, ease: "power2.in", stagger: 0.04 }, 0)
        .to(find("petal"), { scale: 1, duration: 0.8, ease: "back.out(2.6)", stagger: 0.07 }, 0.75)
        .to(find("petals"), { rotation: 90, svgOrigin: "0 0", duration: 2.6, ease: "power2.inOut" }, 0)
        .to(find("eyes"), { scaleY: 0.1, svgOrigin: "0 -2.5", duration: 0.09, yoyo: true, repeat: 3 }, 1.9)
        .to(find("bee"), { keyframes: { x: [0, 16, 34, 40, 20, 0], y: [0, -7, 2, 14, 6, 0] }, duration: 3, ease: "sine.inOut" }, 0)
        .to(find("wing"), { scaleY: 0.3, svgOrigin: "16 40", duration: 0.06, yoyo: true, repeat: 49, ease: "none" }, 0);
    },
  },
  // June: the sun, dressed for it
  {
    art: (
      <>
        <g data-far>
          <g transform="translate(40 86)">
            <g data-part="rays" fill="#ffd05c">
              {turns(12).map((turn) => (
                <path key={turn} transform={`rotate(${turn})`} d="M-4.500 -32L0 -50L4.500 -32Z" />
              ))}
            </g>
          </g>
        </g>
        <g data-near>
          <g data-part="sun">
            <circle cx={40} cy={86} r={27} fill="#ffe27a" />
            <path d="M33 91C36 95 44 95 47 91" stroke="#0f1a5c" strokeWidth={2.4} strokeLinecap="round" />
            <path
              data-part="glasses"
              d="M19 75H61L59 77C59 87 44 88 42 78H38C36 88 21 87 21 77Z"
              fill="#0f1a5c"
            />
          </g>
        </g>
      </>
    ),
    act: (tl, find) => {
      tl.to(find("rays"), { rotation: 60, svgOrigin: "0 0", duration: 3, ease: "power1.inOut" }, 0)
        .to(find("sun"), { y: 5, duration: 0.35, ease: "power2.out" }, 0)
        .to(find("sun"), { y: 0, duration: 1.1, ease: "elastic.out(1, 0.45)" }, 0.35)
        .to(find("glasses"), { y: -30, rotation: 200, transformOrigin: "50% 50%", duration: 0.55, ease: "power2.out" }, 0.35)
        .to(find("glasses"), { y: 0, rotation: 360, duration: 0.8, ease: "bounce.out" }, 0.9);
    },
  },
  // July: an ice lolly that won't last
  {
    art: (
      <>
        <g data-far fill="#ff86a5">
          {[[14, 40], [64, 60], [15, 72], [63, 90], [31, 33]].map(([x, y]) => (
            <circle key={`${x} ${y}`} data-part="dot" cx={x} cy={y} r={2.4} />
          ))}
        </g>
        <g data-near>
          <g data-part="lolly">
            <rect x={36} y={76} width={8} height={21} rx={4} fill="#ffd05c" />
            <rect data-part="drip" x={28} y={74} width={5.500} height={13} rx={2.750} fill="#2135b8" />
            <rect data-part="drip" x={47} y={74} width={5.500} height={10} rx={2.750} fill="#2135b8" />
            <path d="M24 66H56V74C56 77 54 79 51 79H29C26 79 24 77 24 74Z" fill="#2135b8" />
            <path d="M24 52H56V67H24Z" fill="#fff" />
            <path d="M24 53V47C24 25 56 25 56 47V53Z" fill="#e5484d" />
            <path d="M31 46C31 41 33 38 36 37" stroke="#ff9fb4" strokeWidth={2.6} strokeLinecap="round" />
            <path data-part="bite" d="M60 30C53 29 47 33 49 38C45 40 47 46 51 45C52 50 58 50 61 47Z" fill="#ffb3c7" />
          </g>
          <circle data-part="drop" cx={30.700} cy={86} r={2.300} fill="#2135b8" />
        </g>
      </>
    ),
    act: (tl, find) => {
      tl.to(find("bite"), { scale: 0, svgOrigin: "60 36", duration: 0.2 }, 0)
        .to(find("bite"), { scale: 1, duration: 0.18, ease: "power4.out" }, 0.9)
        .to(find("lolly"), { svgOrigin: "40 97", keyframes: { rotation: [0, 0, -9, 7, -4, 0] }, duration: 2, ease: "sine.inOut" }, 0.55)
        .to(find("drip"), { scaleY: 1.35, transformOrigin: "50% 0%", duration: 1.1, ease: "power1.in", stagger: 0.15 }, 0)
        .to(find("drip"), { scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.4)" }, 1.4)
        .to(find("drop"), { y: 20, duration: 0.45, ease: "power2.in" }, 1.2)
        .set(find("drop"), { y: -4 }, 1.8)
        .to(find("drop"), { y: 0, duration: 0.6, ease: "power1.out" }, 1.9)
        .to(find("dot"), { scale: 1.7, transformOrigin: "50% 50%", duration: 0.4, yoyo: true, repeat: 1, stagger: 0.12 }, 0.9);
    },
  },
  // August: a paper boat at sea
  {
    art: (
      <>
        <g data-far>
          <circle data-part="sun" cx={57} cy={42} r={8} fill="#ffd05c" />
          <path data-part="back" d={wave(66)} fill="#5f7cf0" />
        </g>
        <g data-near>
          <g data-part="boat" strokeLinejoin="round">
            <path d="M17 62L26 73H46L55 62L43 63L36 46L29 63Z" fill="#fff" />
            <path d="M36 46L29 63L36 64L43 63Z" fill="#dfe6ff" />
            <path d="M36 48V35" stroke="#0f1a5c" strokeWidth={1.4} strokeLinecap="round" />
            <path d="M36 35L45 39L36 43Z" fill="#e5484d" />
          </g>
          <path data-part="middle" d={wave(76)} fill="#2135b8" />
          <path data-part="front" d={wave(88)} fill="#0f1a5c" />
        </g>
      </>
    ),
    act: (tl, find) => {
      // One wave is 24 wide, so moving by 24 lands on the same picture.
      tl.to(find("back"), { x: 24, duration: 3.2, ease: "none" }, 0)
        .to(find("middle"), { x: -24, duration: 3.2, ease: "none" }, 0)
        .to(find("front"), { x: 24, duration: 3.2, ease: "none" }, 0)
        .to(find("boat"), { svgOrigin: "36 70", keyframes: { rotation: [0, -11, 10, -7, 0], y: [0, -5, 2, -4, 0] }, duration: 3.2, ease: "sine.inOut" }, 0)
        .to(find("sun"), { y: 5, duration: 1.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    },
  },
  // September: the leaves let go
  {
    art: (
      <>
        <g data-far>
          {[[16, 42, 0.3, "#ffd05c"], [62, 38, 0.36, "#e5484d"], [15, 82, 0.34, "#e5484d"], [64, 92, 0.28, "#ffd05c"], [36, 34, 0.24, "#ff8a3d"]].map(
            ([x, y, scale, fill]) => (
              <g key={`${x}`} transform={`translate(${x} ${y}) scale(${scale})`}>
                <path data-part="falling" d={LEAF} fill={String(fill)} />
              </g>
            ),
          )}
        </g>
        <g data-near>
          <g transform="translate(43 67) scale(1.5)">
            <g data-part="leaf" strokeLinecap="round" strokeLinejoin="round">
              <path d={LEAF} fill="#ff8a3d" />
              <path d="M-20 20L10 -9 M-6 6V-6 M-6 6H7 M2 -1V-10 M2 -1H11" stroke="#6b1a35" strokeWidth={1.7} />
            </g>
          </g>
        </g>
      </>
    ),
    act: (tl, find) => {
      tl.to(find("leaf"), { svgOrigin: "-20 20", keyframes: { rotation: [0, 14, -10, 6, -3, 0], scaleX: [1, 0.86, 1.04, 0.95, 1, 1] }, duration: 3.2, ease: "sine.inOut" }, 0);
      // These sit in shrunken groups, so the distances are long.
      drift(tl, find("falling"), { dx: 26, dy: 80, spin: 160, duration: 3 });
    },
  },
  // October: a cat, watching the bats
  {
    art: (
      <>
        <g data-far>
          {[[14, 36], [62, 33], [13, 60], [68, 52], [30, 31]].map(([x, y]) => (
            <path key={`${x} ${y}`} data-part="star" d={`M${x} ${y - 3}L${x + 0.9} ${y - 0.9}L${x + 3} ${y}L${x + 0.9} ${y + 0.9}L${x} ${y + 3}L${x - 0.9} ${y + 0.9}L${x - 3} ${y}L${x - 0.9} ${y - 0.9}Z`} fill="#fff" />
          ))}
          <g data-part="moon">
            <circle cx={43} cy={63} r={24} fill="#ffd05c" />
            <circle cx={55} cy={56} r={4} fill="#f0b83a" />
            <circle cx={49} cy={73} r={2.600} fill="#f0b83a" />
            <circle cx={34} cy={52} r={2.200} fill="#f0b83a" />
          </g>
        </g>
        <g data-near fill="#120a3d">
          <g transform="translate(47 50)">
            <path data-part="bat" d={BAT} />
          </g>
          <g transform="translate(58 68) scale(0.75)">
            <path data-part="bat" d={BAT} />
          </g>
          <path data-part="tail" d="M37 91C48 92 49 83 44 79" stroke="#120a3d" strokeWidth={3} strokeLinecap="round" fill="none" />
          <path d="M20 94C19 83 24 80 25 76L23.500 67L28 70.500H33L37.500 67L36 76C37 80 42 84 41 94Z" />
          <path data-part="eyes" d="M28 75V75.500 M33 75V75.500" stroke="#ffd05c" strokeWidth={2.200} strokeLinecap="round" />
          <path d="M-6 94C14 85 50 87 78 95V106H-6Z" />
        </g>
      </>
    ),
    act: (tl, find) => {
      const bats = find("bat");
      tl.to(bats, { scaleY: -0.4, svgOrigin: "0 0", duration: 0.13, yoyo: true, repeat: 23, ease: "sine.inOut" }, 0)
        .to(bats[0], { keyframes: { x: [0, -20, -30, 6, 14, 0], y: [0, -10, 6, 8, -8, 0] }, duration: 3.2, ease: "sine.inOut" }, 0)
        .to(bats[1], { keyframes: { x: [0, 8, -22, -34, 0], y: [0, -26, -34, -8, 0] }, duration: 3.2, ease: "sine.inOut" }, 0)
        .to(find("tail"), { svgOrigin: "37 91", rotation: 24, duration: 0.4, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0)
        .to(find("eyes"), { keyframes: { x: [0, 1.4, 1.4, -1.4, 0] }, duration: 3, ease: "power2.inOut" }, 0)
        .to(find("star"), { scale: 0.2, transformOrigin: "50% 50%", duration: 0.4, yoyo: true, repeat: 1, stagger: 0.2 }, 0.2)
        .to(find("moon"), { scale: 1.05, svgOrigin: "43 63", duration: 1.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    },
  },
  // November: a candle that goes out, and doesn't stay out
  {
    art: (
      <>
        <g data-far>
          {[[34, "#1d7a7b"], [25, "#2b9190"], [16, "#4bb0a8"]].map(([r, fill]) => (
            <circle key={r} data-part="glow" cx={41} cy={51} r={r} fill={String(fill)} />
          ))}
        </g>
        <g data-near>
          <path data-part="smoke" d="M41 58C36 52 46 47 41 41C37 36 44 33 41 29" stroke="#d6efec" strokeWidth={2} strokeLinecap="round" opacity={0} />
          <path d="M41 68V61" stroke="#0a3536" strokeWidth={2} strokeLinecap="round" />
          <path data-part="flame" d="M41 63C31 61 31 51 41 37C51 51 51 61 41 63Z" fill="#ff8a3d" />
          <path data-part="flame" d="M41 62C36 60 36 55 41 48C46 55 46 60 41 62Z" fill="#ffe27a" />
          <path d="M30 70C30 66 52 66 52 70V106H30Z" fill="#fff" />
          <path d="M30 70C30 66 52 66 52 70V85C52 89 47 89 47 85V79C47 76 43 76 43 79C43 83 38 83 38 79V77C38 75 35 75 35 77V91C35 94 30 94 30 91Z" fill="#cfe6e4" />
        </g>
      </>
    ),
    act: (tl, find) => {
      const flame = find("flame");
      tl.to(flame, { svgOrigin: "41 63", keyframes: { skewX: [0, 14, -10, 18, 26], scaleY: [1, 0.9, 1.08, 0.8, 0.5] }, duration: 0.9, ease: "sine.inOut" }, 0)
        .to(flame, { scale: 0, duration: 0.14 }, 0.9)
        .to(find("glow"), { scale: 0, svgOrigin: "41 51", duration: 0.35, ease: "power2.in", stagger: { each: 0.05, from: "end" } }, 0.85)
        .to(find("smoke"), { opacity: 1, duration: 0.25 }, 1.05)
        .to(find("smoke"), { opacity: 0, y: -10, duration: 0.7, ease: "power1.in" }, 1.3)
        .to(flame, { scale: 1, skewX: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", stagger: 0.05 }, 1.95)
        .to(find("glow"), { scale: 1, duration: 0.7, ease: "back.out(2)", stagger: { each: 0.08, from: "end" } }, 2)
        .set(find("smoke"), { y: 0 });
    },
  },
  // December: lights on
  {
    art: (
      <>
        <g data-far fill="#fff6f0">
          {[[14, 38], [60, 36], [15, 60], [67, 56], [25, 47], [53, 46]].map(([x, y]) => (
            <circle key={`${x} ${y}`} data-part="snow" cx={x} cy={y} r={1.700} />
          ))}
        </g>
        <g data-near>
          <path d="M36 84H46V96H36Z" fill="#5c1420" />
          <path data-part="tier" d="M41 62L66 88H16Z" fill="#0d4a35" />
          <path data-part="tier" d="M41 50L60 73H22Z" fill="#14654a" />
          <path data-part="tier" d="M41 38L54 57H28Z" fill="#1f8a63" />
          {[[36, 53, "#ffd05c"], [46, 54, "#ff9fb4"], [31, 69, "#93a8ff"], [42, 67, "#fff"], [52, 70, "#ffd05c"], [25, 84, "#ff9fb4"], [36, 82, "#ffd05c"], [47, 84, "#93a8ff"], [57, 84, "#fff"]].map(
            ([x, y, fill]) => (
              <circle key={`${x} ${y}`} data-part="light" cx={x} cy={y} r={2} fill={String(fill)} />
            ),
          )}
          <path data-part="star" d="M41 30L43 35.300L48.600 35.500L44.200 39L45.700 44.500L41 41.300L36.300 44.500L37.800 39L33.400 35.500L39 35.300Z" fill="#ffd05c" />
          <path d="M-6 94C14 87 52 88 78 93V106H-6Z" fill="#fff6f0" />
        </g>
      </>
    ),
    act: (tl, find) => {
      tl.to(find("tier"), { svgOrigin: "41 92", rotation: 5, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut", stagger: 0.06 }, 0)
        .to(find("light"), { scale: 0, transformOrigin: "50% 50%", duration: 0.15, stagger: 0.03 }, 0)
        .to(find("light"), { scale: 1, duration: 0.5, ease: "back.out(4)", stagger: 0.1 }, 0.7)
        .to(find("star"), { rotation: 360, svgOrigin: "41 38", duration: 1.1, ease: "back.out(1.4)" }, 1.5)
        .to(find("star"), { scale: 1.4, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.7);
      drift(tl, find("snow"), { dx: 3, dy: 34, duration: 2.8 });
    },
  },
];

export function CoverArt({ month }: { month: number }) {
  return (
    <svg aria-hidden data-art={month} viewBox="0 0 72 100" preserveAspectRatio="xMidYMid slice" fill="none">
      {SCENES[month].art}
    </svg>
  );
}

/** The act for a cover, paused at its start. */
export function coverAct(art: Element) {
  const tl = gsap.timeline({ paused: true });
  SCENES[Number(art.getAttribute("data-art"))].act(tl, (part) => [
    ...art.querySelectorAll(`[data-part="${part}"]`),
  ]);
  return tl;
}
