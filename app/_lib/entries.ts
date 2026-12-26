import "server-only";
import { neon, neonConfig } from "@neondatabase/serverless";
import type { JSONContent } from "@tiptap/react";
import { PRIVACY_VERSION, TERMS_VERSION } from "../_legal/details";
import { neonFetch } from "./neon-fetch";
import { seal, unseal } from "./seal";

// Gets past routers that won't look up Neon. A real host doesn't need it.
if (process.env.NODE_ENV === "development") neonConfig.fetchFunction = neonFetch;

// Every query takes the user id and filters on it. Callers must get that id from
// Clerk's auth(), never from the browser.

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

/** What the content column holds. Pages from before encryption are the bare document. */
type Stored = { sealed: string } | JSONContent;

function open(userId: string, date: string, stored: Stored): JSONContent {
  return typeof stored.sealed === "string"
    ? JSON.parse(unseal(userId, date, stored.sealed))
    : stored;
}

export async function loadEntry(userId: string, date: string) {
  const [row] = await db()`
    select content from diary_entries
    where user_id = ${userId} and entry_date = ${date}`;
  return row ? open(userId, date, row.content as Stored) : null;
}

/** The whole diary, oldest page first. */
export async function loadAllEntries(userId: string) {
  const rows = await db()`
    select entry_date::text as date, content from diary_entries
    where user_id = ${userId} order by entry_date`;
  return rows.map((row) => ({
    date: row.date as string,
    content: open(userId, row.date, row.content as Stored),
  }));
}

/** Every date the user has written on, as YYYY-MM-DD. */
export async function listWrittenDates(userId: string) {
  const rows = await db()`
    select entry_date::text as date from diary_entries
    where user_id = ${userId} order by entry_date`;
  return rows.map((row) => row.date as string);
}

export async function storeEntry(userId: string, date: string, content: JSONContent) {
  const sealed = seal(userId, date, JSON.stringify(content));
  await db()`
    insert into diary_entries (user_id, entry_date, content)
    values (${userId}, ${date}, ${JSON.stringify({ sealed })}::jsonb)
    on conflict (user_id, entry_date)
    do update set content = excluded.content, updated_at = now()`;
}

export async function removeEntry(userId: string, date: string) {
  await db()`
    delete from diary_entries where user_id = ${userId} and entry_date = ${date}`;
}

const SAVES_PER_MINUTE = 20;
const SAVES_PER_DAY = 500;

/** Counts one more save, and says whether the person is still within the limits. */
export async function countSave(userId: string) {
  const rows = await db()`
    insert into save_counts as c (user_id, period, started_at, saves)
    values (${userId}, 'day', now(), 1), (${userId}, 'minute', now(), 1)
    on conflict (user_id, period) do update set
      saves = case when c.started_at < now() - ('1 ' || c.period)::interval then 1 else c.saves + 1 end,
      started_at = case when c.started_at < now() - ('1 ' || c.period)::interval then now() else c.started_at end
    returning period, saves`;
  return rows.every(
    ({ period, saves }) => saves <= (period === "day" ? SAVES_PER_DAY : SAVES_PER_MINUTE),
  );
}

/** Whether the person has accepted the terms and privacy page as they are now. */
export async function hasAgreed(userId: string) {
  const rows = await db()`
    select 1 from agreements
    where user_id = ${userId} and is_adult
      and terms_version = ${TERMS_VERSION} and privacy_version = ${PRIVACY_VERSION}`;
  return rows.length > 0;
}

/** Records that the person said they are an adult and accepted the current versions. */
export async function storeAgreement(userId: string) {
  await db()`
    insert into agreements (user_id, terms_version, privacy_version, is_adult)
    values (${userId}, ${TERMS_VERSION}, ${PRIVACY_VERSION}, true)
    on conflict do nothing`;
}

/** Deletes everything stored here about one person. */
export async function removeEverything(userId: string) {
  const sql = db();
  await sql.transaction([
    sql`delete from diary_entries where user_id = ${userId}`,
    sql`delete from save_counts where user_id = ${userId}`,
    sql`delete from agreements where user_id = ${userId}`,
  ]);
}
