import "server-only";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { hasAgreed } from "../_lib/entries";

/** The signed-in person's id, once they have accepted the current terms. */
export async function requireWriter() {
  const { userId } = await auth();
  if (!userId) redirect("/");
  if (!(await hasAgreed(userId))) redirect("/deardiary/welcome");
  return userId;
}
