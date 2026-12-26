// Creates the diary's tables. Safe to run again: it never drops or changes data.
import { readFile } from "node:fs/promises";
import { neon, neonConfig } from "@neondatabase/serverless";
import { neonFetch } from "../app/_lib/neon-fetch.ts";

neonConfig.fetchFunction = neonFetch;
const sql = neon(process.env.DATABASE_URL);
const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
const statements = schema.replace(/^--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
for (const statement of statements) await sql.query(statement);
console.log("The diary's tables are ready.");
