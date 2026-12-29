"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { parseDateKey } from "../../_lib/dates";
import { strokePath } from "../../_lib/tally";
import { useToday } from "../../_lib/use-today";
import type { SaveResult } from "../actions";
import { Badge } from "../badge";
import { Doodle } from "../doodles";
import { MONTHS } from "../months";
import { chooseScramble, useScramble } from "../scramble";
import { SignOutButton } from "../sign-out";
import { ThemePicker } from "../theme-picker";
import type { Owner, OwnerChange } from "../use-owner";
import { DeleteDialog } from "./delete-dialog";

const BUTTON =
  "cursor-pointer rounded-[1.1rem_0.8rem_1rem_0.85rem] bg-desk-text px-4 py-2 text-sm font-bold text-desk text-shadow-none transition-[rotate] hover:-rotate-1";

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
  onDelete,
}: {
  owner: Owner;
  written: string[];
  onChange: (change: OwnerChange) => Promise<void>;
  onSecurity: () => void;
  onDelete: () => Promise<SaveResult>;
}) {
  const today = useToday();
  const scramble = useScramble();
  const deleteDialog = useRef<HTMLDialogElement>(null);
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
    <div className="mx-auto max-w-[52rem] px-[4vw] pt-[max(1rem,2.5vh)] pb-10">
      <header className="on-scene flex items-center justify-between gap-4">
        <Link href="/deardiary" className="py-2 font-bold underline-offset-4 hover:underline">
          <span aria-hidden>← </span>Back to the shelf
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <ThemePicker />
          <SignOutButton />
        </div>
      </header>

      <div className="mt-[max(1rem,6vh)] grid items-start gap-8 md:grid-cols-[1.25fr_1fr] md:gap-10">
        {/* The sticker on the front of an exercise book. */}
        <section className="rounded-[1.1rem_0.8rem_1.2rem_0.9rem] bg-paper p-2 text-ink shadow-[0_24px_50px_-18px_rgb(6_10_40/0.6)]">
          <div className="rounded-[0.8rem_0.55rem_0.85rem_0.6rem] border-2 border-ink p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <Badge doodle={doodle} className="size-14" />
              <h1 className="text-2xl leading-none font-bold tracking-[-0.03em]">
                This diary belongs to
              </h1>
            </div>

            <form
              className="mt-3"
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
                className="w-full border-b-[1.5px] border-rule-line bg-transparent pt-1 font-hand text-[2.6rem] leading-none outline-none! placeholder:text-ink/60 focus:border-margin-red"
              />
              <div className="mt-1.5 flex min-h-8 items-center text-sm">
                {trimmed !== owner.name ? (
                  <button
                    type="submit"
                    disabled={saving}
                    className="cursor-pointer rounded-[0.9rem_0.7rem_0.85rem_0.75rem] bg-[#2135b8] px-3.5 py-1.5 font-bold text-white hover:bg-[#17237a] disabled:opacity-70"
                  >
                    {saving ? "Saving…" : "Save name"}
                  </button>
                ) : (
                  <p>{owner.email}</p>
                )}
              </div>
            </form>

            <fieldset className="mt-3">
              <legend className="text-sm font-bold">Your badge</legend>
              <div className="mt-1.5 grid grid-cols-6 justify-items-center gap-y-1">
                {MONTHS.map((month, i) => (
                  <label key={month.name} data-tip={month.name} className="cursor-pointer">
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
                    <span className="grid size-10 place-items-center rounded-[48%_52%_45%_55%/55%_47%_53%_45%] transition-colors peer-checked:bg-[#ffd05c] peer-checked:text-[#17237a] peer-focus-visible:outline-3 hover:bg-ink-pale [&>svg]:w-6">
                      <Doodle month={i} />
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {failed && (
              <p role="alert" className="mt-3 text-sm font-bold text-red-text">
                That didn’t save. Check your connection and try again.
              </p>
            )}
          </div>
        </section>

        <section className="on-scene md:pt-4">
          <h2 className="text-3xl leading-none font-bold tracking-[-0.03em]">
            {written.length === 0
              ? "No pages yet."
              : `${written.length} ${written.length === 1 ? "page" : "pages"} so far.`}
          </h2>
          <Tally count={written.length} />
          <div className="mt-4 space-y-0.5">
            {run && run.current > 0 && <p>You’re on a run of {days(run.current)}.</p>}
            {run && run.longest > 1 && <p>Your longest run is {days(run.longest)}.</p>}
            {today && first && <p>The first page is from {longDate(first)}.</p>}
            {today && owner.joined && <p>You got this diary on {longDate(owner.joined)}.</p>}
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {written.length > 0 && (
              // A file, not a page: the browser saves it, or shows the reason it can't.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a href="/deardiary/download" className={BUTTON}>
                Download my diary
              </a>
            )}
            <button type="button" onClick={onSecurity} className={BUTTON}>
              Password and security
            </button>
          </div>
          <label className="mt-5 flex w-fit max-w-[24rem] cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              role="switch"
              className="peer sr-only"
              checked={scramble === "on"}
              onChange={(e) => chooseScramble(e.target.checked ? "on" : "off")}
            />
            <span
              aria-hidden
              className="mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-[1rem_0.8rem_0.95rem_0.85rem] border-2 border-current p-0.5 transition-colors peer-checked:bg-desk-text peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 *:transition-transform peer-checked:*:translate-x-5 peer-checked:*:bg-desk"
            >
              <span className="size-4 rounded-[48%_52%_45%_55%/55%_47%_53%_45%] bg-current" />
            </span>
            <span>
              <b className="block text-sm">Scramble my past pages</b>
              <span className="block text-sm leading-snug">
                Their words open scattered until you put them in order. Saved in this browser.
              </span>
            </span>
          </label>
          <p className="mt-4 flex flex-wrap gap-x-5 text-sm font-medium">
            <button
              type="button"
              onClick={() => deleteDialog.current?.showModal()}
              className="cursor-pointer py-1 underline underline-offset-4"
            >
              Delete everything
            </button>
            <Link href="/privacy" className="py-1 underline underline-offset-4">
              Privacy
            </Link>
            <Link href="/terms" className="py-1 underline underline-offset-4">
              Terms
            </Link>
          </p>
        </section>
      </div>
      <DeleteDialog ref={deleteDialog} pages={written.length} onDelete={onDelete} />
    </div>
  );
}

/** One pen stroke per page written, in fives. */
function Tally({ count }: { count: number }) {
  return (
    <div
      aria-hidden
      className="mt-3.5 grid max-h-44 grid-cols-[repeat(auto-fill,1.9rem)] gap-x-3 gap-y-2.5 overflow-y-auto"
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
