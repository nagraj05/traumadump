// Creates the diary table. Safe to run again: it never drops or changes data.
import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
await sql.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
console.log("diary_entries is ready.");
