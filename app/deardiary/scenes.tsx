import type { CSSProperties } from "react";
import { noise } from "../_lib/noise";
import "./scenes.css";
import { THEMES, type Theme } from "./themes";

// Each scene is a drawing that fills its box and moves with CSS alone. Without motion
// it is a still picture. Positions are percentages so the theme previews can reuse them.

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const secs = (n: number) => `${n.toFixed(1)}s`;

/** Every theme's scene behind the page. CSS shows the one that is switched on. */
export function Backdrop() {
  return (
    <div aria-hidden className="backdrop pointer-events-none fixed inset-0 -z-10 overflow-clip">
      {THEMES.map(({ id }) => (
        <div key={id} data-scene={id} className="absolute inset-0">
          <Scene theme={id} />
        </div>
      ))}
    </div>
  );
}

export function Scene({ theme }: { theme: Theme }) {
  const Drawing = DRAWINGS[theme];
  return (
    <span className={`scene scene-${theme}`}>
      <Drawing />
    </span>
  );
}

/** Pen doodles that draw themselves, wait, and are gone again. */
function Ballpoint() {
  const doodles = [
    { d: "M6 60C20 10 44 10 40 44C36 74 14 66 28 40C44 12 74 12 70 46C66 76 44 66 58 40C74 12 104 12 100 46C96 76 76 66 90 40C102 18 124 16 134 34", x: 0.02, y: 0.62, w: 24 },
    { d: "M60 60C54 52 66 46 70 56C76 70 54 78 46 64C36 46 60 32 76 42C98 56 86 92 60 92C28 92 18 58 34 36C52 10 96 14 108 44", x: 0.76, y: 0.55, w: 18 },
    { d: "M20 90L62 8L96 92L8 40L116 36Z", x: 0.42, y: 0.68, w: 13 },
    { d: "M4 20L18 60L32 20L46 60L60 20L74 60L88 20L102 60L116 20L130 60", x: 0.3, y: 0.02, w: 20 },
    { d: "M6 84C40 88 84 70 108 22 M84 26L110 18L116 46", x: 0.62, y: 0.1, w: 14 },
    { d: "M60 92C16 62 6 40 14 24C24 6 50 12 60 34C70 12 98 6 106 24C114 42 100 64 60 92Z", x: 0.13, y: 0.2, w: 12 },
  ];
  return doodles.map(({ d, x, y, w }, i) => (
    <svg
      key={i}
      viewBox="0 0 136 100"
      fill="none"
      style={{ left: pct(x), top: pct(y), width: `${w}%` }}
    >
      <path d={d} pathLength={1} className="scene-doodle" style={{ animationDelay: secs(i * -3.7) }} />
    </svg>
  ));
}

/** Folded planes crossing a ruled page. */
function Planes() {
  return [0.16, 0.48, 0.76].map((y, i) => (
    <span
      key={y}
      className="scene-flight"
      style={
        {
          top: pct(y),
          "--rest": pct(0.2 + i * 0.27),
          animationDuration: secs(26 + i * 9),
          animationDelay: secs(i * -13 - 5),
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 260 90" fill="none" className="scene-plane" style={{ animationDelay: secs(i * -2) }}>
        <path d="M4 66C40 88 62 40 88 54C112 68 92 92 82 74C74 54 124 48 164 52" className="scene-trail" />
        <path d="M176 52L252 14L214 78L202 58Z" className="scene-wing" />
        <path d="M202 58L252 14L196 74Z" className="scene-fold" />
      </svg>
    </span>
  ));
}

/** Twinkling stars, a moon, and now and then one that falls. */
function Night() {
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="scene-star"
          style={{
            left: pct(((i * 13) % 34) / 34 + noise(i) * 0.02),
            top: pct(noise(i + 40)),
            width: `${(0.45 + noise(i + 80) ** 3 * 1.5).toFixed(2)}rem`,
            animationDelay: secs(noise(i + 120) * -6),
            animationDuration: secs(3 + noise(i + 160) * 4),
          }}
        >
          <path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" />
        </svg>
      ))}
      <svg viewBox="0 0 100 100" className="scene-moon">
        <path d="M66 6C30 8 10 34 16 62C24 92 60 102 86 78C52 82 34 42 66 6Z" />
      </svg>
      <i className="scene-meteor" style={{ left: "18%", top: "12%" }} />
      <i className="scene-meteor" style={{ left: "58%", top: "32%", animationDelay: "-6.5s" }} />
    </>
  );
}

/** Rain from two slow clouds. */
function Rain() {
  return (
    <>
      {Array.from({ length: 40 }, (_, i) => (
        <span
          key={i}
          className="scene-fall scene-drop"
          style={
            {
              left: pct(((i * 11) % 40) / 40 + noise(i) * 0.02),
              "--rest": pct(noise(i + 30)),
              animationDuration: secs(1.3 + noise(i + 60) * 1.1),
              animationDelay: secs(noise(i + 90) * -3),
            } as CSSProperties
          }
        >
          <i style={{ height: `${(1 + noise(i + 120) * 1.5).toFixed(2)}rem` }} />
        </span>
      ))}
      {[0.04, 0.58].map((x, i) => (
        <svg
          key={x}
          viewBox="0 0 200 90"
          className="scene-cloud"
          style={{ left: pct(x), top: pct(i * 0.07 - 0.03), animationDelay: secs(i * -9) }}
        >
          <path d="M36 80C8 80 4 46 32 42C32 16 70 8 84 28C100 4 144 10 146 40C182 36 194 78 162 80Z" />
        </svg>
      ))}
    </>
  );
}

/** Flowers swaying at the bottom while petals come down. */
function Garden() {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="scene-fall scene-petal"
          style={
            {
              left: pct(((i * 7) % 16) / 16 + noise(i) * 0.05),
              "--rest": pct(noise(i + 30) * 0.8),
              animationDuration: secs(13 + noise(i + 60) * 10),
              animationDelay: secs(noise(i + 90) * -23),
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" style={{ animationDelay: secs(noise(i + 5) * -5) }}>
            <path d="M12 1C21 7 21 17 12 23C3 17 3 7 12 1Z" className={`scene-petal-${i % 3}`} />
          </svg>
        </span>
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 60 140"
          fill="none"
          className="scene-flower"
          style={{
            left: pct(i / 13 + noise(i + 200) * 0.03),
            height: `${(6 + noise(i + 220) * 6).toFixed(2)}rem`,
            animationDelay: secs(noise(i + 240) * -6),
          }}
        >
          <path d="M30 140C26 104 34 76 30 40 M30 108C14 106 8 94 8 84C22 84 30 94 30 108 M31 92C46 90 52 80 52 70C40 70 32 78 31 92" className="scene-stem" />
          {[0, 72, 144, 216, 288].map((turn) => (
            <path
              key={turn}
              d="M30 28C20 18 24 4 30 4C36 4 40 18 30 28Z"
              transform={`rotate(${turn} 30 28)`}
              className={`scene-petal-${i % 3}`}
            />
          ))}
          <circle cx={30} cy={28} r={5} className="scene-heart" />
        </svg>
      ))}
    </>
  );
}

const DRAWINGS: Record<Theme, () => React.ReactNode> = {
  ink: Ballpoint,
  paper: Planes,
  night: Night,
  rain: Rain,
  garden: Garden,
};
