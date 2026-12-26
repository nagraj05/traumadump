/** Logs that something failed, without ever repeating what someone wrote. */
export function logFailure(what: string, error: unknown) {
  // A JSON error quotes the text it choked on, which here would be the diary.
  const reason =
    error instanceof SyntaxError ? "unreadable data" : error instanceof Error ? error.message : "unknown";
  console.error(`${what} failed:`, reason);
}
