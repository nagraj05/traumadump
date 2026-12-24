"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { parseDateKey } from "../../_lib/dates";
import { strokePath } from "../../_lib/tally";
import { useToday } from "../../_lib/use-today";
import { Badge } from "../badge";
import { Doodle } from "../doodles";
import { MONTHS } from "../months";
import { ThemePicker } from "../theme-picker";
import type { Owner, OwnerChange } from "../use-owner";

const dayNumber = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
const longDate = (d: Date) =>
  d.toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** Longest run of days in a row, and the run that is still going. Dates come sorted. */
function runs(written: string[], today: Date) {
  let longest = 0;
  let run = 0;
  let last = -Infinity;
  for (const key of written) {
    const day = dayNumber(parseDateKey(key)!);
    run = day === last + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    last = day;
  }
  // Today isn't over, so a run that reached yesterday still counts.
  return { longest, current: dayNumber(today) - last <= 1 ? run : 0 };
}

export function OwnerPage({
  owner,
  written,
  onChange,
  onSecurity,
  onSignOut,
}: {
  owner: Owner;
  written: string[];
  onChange: (change: OwnerChange) => Promise<void>;
  onSecurity: () => void;
  onSignOut: () => void;
}) {
  const today = useToday();
  const [name, setName] = useState(owner.name);
  const [doodle, setDoodle] = useState(owner.doodle);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = async (next: OwnerChange) => {
    setFailed(false);
    setSaving(true);
    try {
      await onChange(next);
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const run = useMemo(() => (today ? runs(written, today) : null), [written, today]);
  const first = written.length > 0 ? parseDateKey(written[0]) : null;
  const trimmed = name.trim();

  return (
    <div className="mx-auto max-w-6xl px-[4vw] pt-[max(1.5rem,4vh)] pb-16">
      <header className="flex items-center justify-between gap-4">
        <Link href="/deardiary" className="py-2 text-lg font-bold hover:underline">
          <span aria-hidden>← </span>Back to the shelf
        </Link>
        <ThemePicker />
      </header>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
        {/* The sticker on the front of an exercise book. */}
        <section className="rounded-[1.6rem_1.2rem_1.7rem_1.3rem] bg-paper p-3 text-ink shadow-[0_24px_50px_-18px_rgb(6_10_40/0.6)]">
          <div className="rounded-[1.1rem_0.9rem_1.2rem_0.8rem] border-3 border-ink p-6 sm:p-9">
            <div className="flex items-center gap-5">
              <Badge doodle={doodle} className="size-20 sm:size-24" />
              <h1 className="text-3xl leading-none font-bold tracking-[-0.035em] text-balance sm:text-5xl">
                This diary belongs to
              </h1>
            </div>

            <form
              className="mt-6"
              onSubmit={async (e) => {
                e.preventDefault();
                setName(trimmed);
                if (trimmed !== owner.name) await change({ penName: trimmed });
              }}
            >
              <input
                aria-label="Your name"
                value={name}
                maxLength={40}
                autoComplete="off"
                placeholder="Write your name"
                onChange={(e) => setName(e.target.value)}
                className="w-full border-b-2 border-rule-line bg-transparent pt-2 font-hand text-6xl leading-none outline-none placeholder:text-ink/60 focus:border-margin-red sm:text-7xl"
              />
              <div className="mt-3 flex min-h-11 items-center gap-4">
                {trimmed !== owner.name ? (
                  <button
                    type="submit"
                    disabled={saving}
                    className="cursor-pointer rounded-[1.3rem_1rem_1.2rem_1.1rem] bg-[#2135b8] px-5 py-2.5 font-bold text-white hover:bg-[#17237a] disabled:opacity-70"
                  >
                    {saving ? "Saving…" : "Save name"}
                  </button>
                ) : (
                  <p>{owner.email}</p>
                )}
              </div>
            </form>

            <fieldset className="mt-5">
              <legend className="text-lg font-bold">Your badge</legend>
              <div className="mt-3 grid grid-cols-6 gap-2 sm:gap-3">
                {MONTHS.map((month, i) => (
                  <label key={month.name} title={month.name} className="cursor-pointer">
                    <input
                      type="radio"
                      name="badge"
                      className="peer sr-only"
                      aria-label={`${month.name} drawing`}
                      checked={doodle === i}
                      onChange={async () => {
                        const before = doodle;
                        setDoodle(i);
                        if (!(await change({ doodle: i }))) setDoodle(before);
                      }}
                    />
                    <span className="grid aspect-square place-items-center rounded-[48%_52%_45%_55%/55%_47%_53%_45%] transition-colors peer-checked:bg-[#ffd05c] peer-checked:text-[#17237a] peer-focus-visible:outline-3 hover:bg-ink-pale [&>svg]:w-3/5">
                      <Doodle month={i} />
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {failed && (
              <p role="alert" className="mt-4 font-bold text-red-text">
                That didn’t save. Check your connection and try again.
              </p>
            )}
          </div>
        </section>

        <section className="lg:pt-6">
          <h2 className="text-4xl leading-none font-bold tracking-[-0.035em] sm:text-6xl">
            {written.length === 0
              ? "No pages yet."
              : `${written.length} ${written.length === 1 ? "page" : "pages"} so far.`}
          </h2>
          <Tally count={written.length} />
          <div className="mt-6 space-y-1 text-lg">
            {run && run.current > 0 && <p>You’re on a run of {days(run.current)}.</p>}
            {run && run.longest > 1 && <p>Your longest run is {days(run.longest)}.</p>}
            {today && first && <p>The first page is from {longDate(first)}.</p>}
            {today && owner.joined && <p>You got this diary on {longDate(owner.joined)}.</p>}
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            <button
              type="button"
              onClick={onSignOut}
              className="cursor-pointer rounded-[1.6rem_1.1rem_1.5rem_1.2rem] bg-desk-text px-7 py-3.5 text-lg font-bold text-desk transition-[rotate] hover:-rotate-1"
            >
              Sign out
            </button>
            <button
              type="button"
              onClick={onSecurity}
              className="cursor-pointer py-2 text-lg font-bold decoration-2 underline-offset-[6px] hover:underline"
            >
              Password and security
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

/** One pen stroke per page written, in fives. */
function Tally({ count }: { count: number }) {
  return (
    <div
      aria-hidden
      className="mt-6 grid max-h-72 grid-cols-[repeat(auto-fill,2.6rem)] gap-x-4 gap-y-4 overflow-y-auto"
    >
      {Array.from({ length: Math.ceil(count / 5) }, (_, group) => (
        <svg
          key={group}
          viewBox="-2 0 48 40"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.8}
          strokeLinecap="round"
        >
          {Array.from({ length: Math.min(5, count - group * 5) }, (_, n) => (
            <path key={n} d={strokePath(group * 5 + n)} />
          ))}
        </svg>
      ))}
    </div>
  );
}
