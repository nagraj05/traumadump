import "server-only";
import { neon, neonConfig } from "@neondatabase/serverless";
import type { JSONContent } from "@tiptap/react";
import { neonFetch } from "./neon-fetch";

// Gets past routers that won't look up Neon. A real host doesn't need it.
if (process.env.NODE_ENV === "development") neonConfig.fetchFunction = neonFetch;

// Every query takes the user id and filters on it. Callers must get that id from
// Clerk's auth(), never from the browser.

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

export async function loadEntry(userId: string, date: string) {
  const [row] = await db()`
    select content from diary_entries
    where user_id = ${userId} and entry_date = ${date}`;
  return (row?.content as JSONContent | undefined) ?? null;
}

/** Every date the user has written on, as YYYY-MM-DD. */
export async function listWrittenDates(userId: string) {
  const rows = await db()`
    select entry_date::text as date from diary_entries
    where user_id = ${userId} order by entry_date`;
  return rows.map((row) => row.date as string);
}

export async function storeEntry(userId: string, date: string, content: JSONContent) {
  await db()`
    insert into diary_entries (user_id, entry_date, content)
    values (${userId}, ${date}, ${JSON.stringify(content)}::jsonb)
    on conflict (user_id, entry_date)
    do update set content = excluded.content, updated_at = now()`;
}

export async function removeEntry(userId: string, date: string) {
  await db()`
    delete from diary_entries where user_id = ${userId} and entry_date = ${date}`;
}
