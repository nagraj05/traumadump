// Locks any page that is still stored as readable text. Safe to run again.
// First writes those pages to a readable backup file in the project folder; once you
// have checked your diary, move that file somewhere safe or delete it.
import { writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { neon, neonConfig } from "@neondatabase/serverless";
import { neonFetch } from "../app/_lib/neon-fetch.ts";
import { seal, unseal } from "../app/_lib/seal.ts";

neonConfig.fetchFunction = neonFetch;
const sql = neon(process.env.DATABASE_URL);

const readable = await sql`
  select user_id, entry_date::text as date, content, updated_at::text as updated_at
  from diary_entries where not content ? 'sealed' order by user_id, entry_date`;
if (readable.length === 0) {
  console.log("Nothing to do: every page is already encrypted.");
  process.exit();
}

const backup = `diary-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
await writeFile(backup, JSON.stringify(readable, null, 2), { flag: "wx" });
console.log(`Backed up ${readable.length} pages to ${backup}`);

const locked = readable.map((page) => {
  const sealed = seal(page.user_id, page.date, JSON.stringify(page.content));
  if (!isDeepStrictEqual(JSON.parse(unseal(page.user_id, page.date, sealed)), page.content)) {
    throw new Error(`${page.date} did not survive encryption. Nothing was changed.`);
  }
  return { ...page, sealed };
});

// All or nothing, and a page saved in the meantime is left for the next run.
await sql.transaction(
  locked.map(
    (page) => sql`
      update diary_entries set content = ${JSON.stringify({ sealed: page.sealed })}::jsonb
      where user_id = ${page.user_id} and entry_date = ${page.date}
        and updated_at = ${page.updated_at}::timestamptz`,
  ),
);

let opened = 0;
for (const page of readable) {
  const [row] = await sql`
    select content from diary_entries
    where user_id = ${page.user_id} and entry_date = ${page.date}`;
  if (
    row?.content.sealed &&
    isDeepStrictEqual(JSON.parse(unseal(page.user_id, page.date, row.content.sealed)), page.content)
  ) {
    opened += 1;
  }
}
console.log(`Encrypted and read back from the database: ${opened} of ${readable.length}`);
if (opened !== readable.length) process.exitCode = 1;
