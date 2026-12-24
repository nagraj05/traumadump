import type { CSSProperties, ReactNode, Ref } from "react";
import type { Month } from "./months";

/**
 * A closed book as a real box: six faces around its own centre, front cover
 * towards the viewer. Rotate it 90 degrees around Y to see the spine.
 * Size it by setting --h on a parent.
 */
export function Book({
  month,
  ref,
  page,
  ribbon = false,
}: {
  month: Month;
  ref?: Ref<HTMLDivElement>;
  /** What the first page shows once the cover is opened. */
  page?: ReactNode;
  ribbon?: boolean;
}) {
  return (
    <div
      ref={ref}
      data-book
      className="book"
      style={
        {
          "--cover": month.cover,
          "--cover-text": month.text,
          "--t": `calc(var(--h) * ${month.thickness})`,
        } as CSSProperties
      }
    >
      <div className="book-back" />
      <div className="book-edge-top" />
      <div className="book-edge-bottom" />
      <div className="book-edge-side" />
      <div className="book-spine">
        <span>{month.name}</span>
        {ribbon && <i className="book-ribbon" />}
      </div>
      <div className="book-front">
        <div className="book-page">{page}</div>
        <div data-cover className="book-cover">
          <div className="book-cover-outside">
            <span>{month.name}</span>
          </div>
          <div className="book-cover-inside" />
        </div>
      </div>
    </div>
  );
}
