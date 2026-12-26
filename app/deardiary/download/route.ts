import { auth } from "@clerk/nextjs/server";
import { diaryFile } from "../../_lib/diary-file";
import { loadAllEntries } from "../../_lib/entries";
import { logFailure } from "../../_lib/log-failure";

/** The signed-in person's whole diary, as one file. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) return text("You’ve been signed out. Sign in and try again.", 401);

  let file: string;
  try {
    file = diaryFile(await loadAllEntries(userId));
  } catch (error) {
    logFailure("Downloading a diary", error);
    return text("Your diary couldn’t be fetched just now. Go back and try again in a minute.", 500);
  }
  return new Response(file, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="dear-diary-${new Date().toISOString().slice(0, 10)}.html"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const text = (message: string, status: number) =>
  new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
