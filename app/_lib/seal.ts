import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

// Locks a page before it is stored: AES-256-GCM, with a separate key for each person
// derived from DIARY_KEY. The person and the day are bound in as well, so a page copied
// onto someone else's row, or another day, won't open.
//
// Losing DIARY_KEY loses every page. Changing it makes the existing ones unreadable.

const VERSION = "v1";
const IV_BYTES = 12;
const TAG_BYTES = 16;

function keyFor(userId: string) {
  const master = Buffer.from(process.env.DIARY_KEY ?? "", "base64");
  if (master.length !== 32) throw new Error("DIARY_KEY must be set to 32 bytes in base64");
  return Buffer.from(hkdfSync("sha256", master, "", `diary-page:${userId}`, 32));
}

const label = (userId: string, date: string) => Buffer.from(JSON.stringify([VERSION, userId, date]));

export function seal(userId: string, date: string, text: string) {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", keyFor(userId), iv);
  cipher.setAAD(label(userId, date));
  const locked = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return `${VERSION}.${Buffer.concat([iv, cipher.getAuthTag(), locked]).toString("base64")}`;
}

/** Throws if the page was changed, moved, or locked with a different key. */
export function unseal(userId: string, date: string, sealed: string) {
  const [version, data] = sealed.split(".");
  if (version !== VERSION || !data) throw new Error("Unknown page format");
  const bytes = Buffer.from(data, "base64");
  const decipher = createDecipheriv("aes-256-gcm", keyFor(userId), bytes.subarray(0, IV_BYTES), {
    authTagLength: TAG_BYTES,
  });
  decipher.setAAD(label(userId, date));
  decipher.setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
  return Buffer.concat([
    decipher.update(bytes.subarray(IV_BYTES + TAG_BYTES)),
    decipher.final(),
  ]).toString("utf8");
}
