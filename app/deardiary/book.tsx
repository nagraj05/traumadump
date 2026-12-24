import type { CSSProperties, ReactNode, Ref } from "react";
import { CoverArt } from "./cover-art";
import { MONTHS } from "./months";

/**
 * A closed book as a real box: six faces around its own centre, front cover
 * towards the viewer. Size it by setting --h on a parent.
 */
export function Book({
  index,
  year,
  ref,
  page,
  ribbon = false,
}: {
  /** 0 for January. */
  index: number;
  year?: number;
  ref?: Ref<HTMLDivElement>;
  /** What the first page shows once the cover is opened. */
  page?: ReactNode;
  ribbon?: boolean;
}) {
  const month = MONTHS[index];
  return (
    <div
      ref={ref}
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
      </div>
      <div className="book-front">
        <div className="book-page">{page}</div>
        <div data-cover className="book-cover">
          <div className="book-cover-outside">
            <CoverArt month={index} />
            <span className="book-cover-name">{month.name}</span>
            <span className="book-cover-year">{year}</span>
            {ribbon && <i className="book-ribbon" />}
          </div>
          <div className="book-cover-inside" />
        </div>
      </div>
    </div>
  );
}
