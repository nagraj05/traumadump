import Link from "next/link";
import { toDateKey } from "../_lib/dates";
import { slashPath } from "../_lib/tally";
import { MONTHS } from "./months";

/** A month's calendar on a sheet of paper. Its size follows --h, the sheet's height. */
export function MonthPage({
  index,
  year,
  today,
  written,
  onOpenDay,
}: {
  index: number;
  year: number;
  today: Date;
  written: string[];
  onOpenDay: (href: string) => void;
}) {
  const days = new Date(year, index + 1, 0).getDate();
  // Weeks start on Monday.
  const offset = (new Date(year, index, 1).getDay() + 6) % 7;
  const prefix = toDateKey(new Date(year, index, 1)).slice(0, 8);
  const pages = new Set(written.filter((key) => key.startsWith(prefix)));

  return (
    <div className="flex h-full flex-col p-[8%]">
      <p className="font-hand text-[calc(var(--h)*0.125)] leading-none">{MONTHS[index].name}</p>
      <ol className="mt-[6%] grid grid-cols-7 text-center font-hand text-[calc(var(--h)*0.062)] leading-none">
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(year, index, i + 1);
          const key = toDateKey(date);
          const isToday = date.getTime() === today.getTime();
          const label = date.toLocaleDateString("en", { day: "numeric", month: "long" });
          return (
            <li key={key} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}>
              {date > today ? (
                <span className="grid h-[calc(var(--h)*0.09)] place-items-center text-ink/45">
                  {i + 1}
                </span>
              ) : (
                <Link
                  href={`/deardiary/${key}`}
                  onNavigate={(e) => {
                    // Take over so the loader shows from the moment of the click.
                    e.preventDefault();
                    onOpenDay(`/deardiary/${key}`);
                  }}
                  aria-label={pages.has(key) ? `${label}, written` : label}
                  aria-current={isToday ? "date" : undefined}
                  className={`relative grid h-[calc(var(--h)*0.09)] place-items-center rounded-[45%_55%_50%_50%] outline-offset-0 transition-colors hover:bg-ink-pale ${
                    isToday ? "text-red-text" : ""
                  }`}
                >
                  {i + 1}
                  {pages.has(key) && (
                    <svg
                      aria-hidden
                      viewBox="0 0 48 40"
                      fill="none"
                      className="pointer-events-none absolute inset-0 m-auto h-[92%] overflow-visible"
                    >
                      <path
                        data-slash
                        d={slashPath(index * 31 + i)}
                        pathLength={1}
                        strokeDasharray="1 2"
                        strokeWidth={3}
                        strokeLinecap="round"
                        // Today's number is already red.
                        className={isToday ? "stroke-ink" : "stroke-margin-red"}
                      />
                    </svg>
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-auto font-hand text-[calc(var(--h)*0.062)] leading-none">
        {pages.size === 0
          ? "Nothing written yet."
          : `${pages.size} ${pages.size === 1 ? "page" : "pages"} written.`}
      </p>
    </div>
  );
}
