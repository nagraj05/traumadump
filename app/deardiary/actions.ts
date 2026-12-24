"use server";

import { auth } from "@clerk/nextjs/server";
import type { JSONContent } from "@tiptap/react";
import { revalidatePath } from "next/cache";
import { parseDateKey } from "../_lib/dates";
import { removeEntry, storeEntry } from "../_lib/entries";

export type SaveResult = { ok: true } | { ok: false; message: string };

const MAX_LENGTH = 500_000;

function hasText(node: JSONContent): boolean {
  return Boolean(node.text?.trim()) || (node.content ?? []).some(hasText);
}

/** Saves one day's page for the signed-in user. Saving a blank page removes it. */
export async function savePage(date: string, body: string): Promise<SaveResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "You’ve been signed out. Sign in again to save." };

  if (typeof date !== "string" || !parseDateKey(date) || typeof body !== "string") {
    return { ok: false, message: "This page couldn’t be saved." };
  }
  if (body.length > MAX_LENGTH) {
    return { ok: false, message: "This page is too long to save. Try trimming it." };
  }

  try {
    const content = JSON.parse(body) as JSONContent;
    if (content?.type !== "doc") {
      return { ok: false, message: "This page couldn’t be saved." };
    }
    if (hasText(content)) await storeEntry(userId, date, content);
    else await removeEntry(userId, date);
  } catch (error) {
    // The message only: the error could otherwise carry diary text into the logs.
    console.error("Saving a page failed:", error instanceof Error ? error.message : "unknown");
    return { ok: false, message: "Couldn’t reach the diary. Your words are still here; try again." };
  }

  revalidatePath("/deardiary");
  return { ok: true };
}
