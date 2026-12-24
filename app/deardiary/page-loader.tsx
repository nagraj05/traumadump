import "./page-loader.css";

// One line of loose handwriting. The nib rides the same path that is being drawn.
const SCRIBBLE =
  "M4 30 C10 8 20 6 20 22 C20 36 10 36 14 24 C20 8 32 12 34 26 C35 34 42 32 46 22 C50 12 58 12 58 24 C58 36 48 34 52 24 C58 10 72 14 74 28 C78 34 84 26 88 14 C92 2 98 4 94 18 C90 34 96 34 104 26 C112 16 120 14 120 24 C120 34 110 34 114 24 C120 12 132 14 134 28 C140 34 146 24 152 20 C160 14 166 20 162 28 C158 36 150 30 158 22 C168 14 178 18 180 28 C184 34 194 28 202 20";

/** Shown while a page or the shelf is on its way. */
export function PageLoader({
  label,
  surface = "paper",
  className = "min-h-svh",
}: {
  label: string;
  surface?: "paper" | "ink";
  className?: string;
}) {
  return (
    <div
      role="status"
      className={`page-loader flex flex-col items-center justify-center gap-4 ${
        surface === "paper" ? "ruled text-ink" : "bg-ink text-ink-pale"
      } ${className}`}
    >
      <svg aria-hidden viewBox="0 0 214 44" className="w-[min(70vw,24rem)] overflow-visible">
        <path
          d={SCRIBBLE}
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="page-loader-line"
        />
        <g className="page-loader-pen" style={{ offsetPath: `path("${SCRIBBLE}")` }}>
          <path d="M0 0 L3 -9 L8 -5 Z" className="fill-margin-red" />
          <path d="M3 -9 L20 -36 L27 -31 L8 -5 Z" fill="#ffd05c" />
          <path d="M20 -36 L23 -41 Q28 -42 30 -36 L27 -31 Z" className="fill-margin-red" />
        </g>
      </svg>
      <p className="font-hand text-4xl leading-none sm:text-5xl">{label}</p>
    </div>
  );
}
