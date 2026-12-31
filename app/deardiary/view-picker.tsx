"use client";

import { Picker } from "./picker";
import { VIEWS, type View } from "./views";

/** Chooses how the year is drawn. */
export function ViewPicker({ value, onChoose }: { value: View; onChoose: (view: View) => void }) {
  return (
    <Picker
      title="View"
      value={value}
      onChoose={onChoose}
      closes
      options={VIEWS.map(({ id, label }) => ({
        id,
        label,
        preview: (
          <svg viewBox="0 0 128 80" fill="none" className="size-full bg-desk text-desk-text">
            {PREVIEWS[id]}
          </svg>
        ),
      }))}
      icon={
        <svg aria-hidden viewBox="0 0 48 48" fill="none" className="size-8">
          <path
            d="M7 8L20 7L21 20L8 21Z M28 8L41 9L40 21L27 20Z M8 28L20 27L21 40L7 41Z M34 26L37 32L42 34L37 37L34 42L31 37L26 34L31 32Z"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      }
    />
  );
}

const sparkle = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

const PREVIEWS = {
  books: (
    <>
      <path d="M20 20H44V56H20Z" fill="#e5484d" />
      <path d="M52 20H76V56H52Z" fill="#ffd05c" />
      <path d="M84 20H108V56H84Z" fill="#45b27b" />
      <path d="M23 20V56M55 20V56M87 20V56" stroke="#000" strokeOpacity={0.25} strokeWidth={2} />
    </>
  ),
  pile: (
    <>
      <g fill="#fff" stroke="#8795cf" strokeWidth={1.5} strokeLinejoin="round">
        <path d="M34 50L41 46L49 49L51 57L46 64L37 64L32 58Z M54 51L61 46L69 49L71 58L66 64L56 64L52 58Z M74 50L82 46L90 50L92 58L86 64L77 64L72 57Z" />
        <path d="M44 34L51 30L59 33L61 42L55 48L47 47L42 41Z M64 34L72 30L79 34L81 42L75 48L67 47L62 41Z" />
        <path d="M54 18L62 14L69 18L71 26L65 32L57 31L52 25Z" fill="#ffd05c" />
      </g>
      <path d="M12 66Q64 63 116 66" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
    </>
  ),
  line: (
    <path
      d="M8 54Q20 52 30 54C48 56 48 22 37 24C26 27 34 56 48 54C68 52 66 14 54 18C42 24 54 56 72 54L78 28L82 58L88 20L92 56Q104 53 120 54"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  stars: (
    <>
      <path
        d="M64 64L42 44L38 28L50 18L64 28L78 18L90 28L86 44Z"
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1.5}
      />
      <path
        d={[[64, 64], [42, 44], [38, 28], [50, 18], [64, 28], [78, 18], [90, 28], [86, 44]]
          .map(([x, y], i) => sparkle(x, y, i % 3 ? 5 : 8))
          .join("")}
        fill="currentColor"
      />
    </>
  ),
};
