/** The first year anyone can write in. */
export const FIRST_YEAR = 2025;

/** A calendar day as YYYY-MM-DD, with no time zone attached. */
export function toDateKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Reads YYYY-MM-DD, or returns null if it is not a real day. */
export function parseDateKey(key: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toDateKey(date) === key ? date : null;
}

/** Keeps the diary to real days. The furthest ahead any time zone gets is 14 hours. */
export function isWritable(date: string) {
  const latest = new Date(Date.now() + 14 * 36e5).toISOString().slice(0, 10);
  return Boolean(parseDateKey(date)) && date >= `${FIRST_YEAR}-01-01` && date <= latest;
}
