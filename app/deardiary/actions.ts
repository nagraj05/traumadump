"use server";

import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import type { JSONContent } from "@tiptap/react";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isWritable } from "../_lib/dates";
import {
  countSave,
  hasAgreed,
  removeEntry,
  removeEverything,
  storeAgreement,
  storeEntry,
} from "../_lib/entries";
import { logFailure } from "../_lib/log-failure";

export type SaveResult = { ok: true } | { ok: false; message: string };

const MAX_LENGTH = 500_000;

function hasText(node: JSONContent): boolean {
  return Boolean(node.text?.trim()) || (node.content ?? []).some(hasText);
}

/** Saves one day's page for the signed-in user. Saving a blank page removes it. */
export async function savePage(date: string, body: string): Promise<SaveResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "You’ve been signed out. Sign in again to save." };

  if (typeof date !== "string" || !isWritable(date) || typeof body !== "string") {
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
    // Also stops a deleted account's last open tab from writing pages nobody can reach.
    if (!(await hasAgreed(userId))) {
      return {
        ok: false,
        message: "The terms have changed. Copy your words, then reload the page to accept them.",
      };
    }
    if (!(await countSave(userId))) {
      return {
        ok: false,
        message: "That’s a lot of saves. Your words are still here; wait a minute and try again.",
      };
    }
    if (hasText(content)) await storeEntry(userId, date, content);
    else await removeEntry(userId, date);
  } catch (error) {
    logFailure("Saving a page", error);
    return { ok: false, message: "Couldn’t reach the diary. Your words are still here; try again." };
  }

  revalidatePath("/deardiary");
  return { ok: true };
}

/** Records someone's age confirmation and agreement, then opens their diary. */
export async function agree(_previous: SaveResult | null, form: FormData): Promise<SaveResult> {
  if (form.get("adult") !== "on" || form.get("terms") !== "on") {
    return { ok: false, message: "Tick both boxes to open your diary." };
  }
  try {
    // Asks Clerk itself: a session outlives its deleted account by up to a minute.
    const user = await currentUser();
    if (!user) return { ok: false, message: "You’ve been signed out. Sign in again to carry on." };
    await storeAgreement(user.id);
  } catch (error) {
    logFailure("Recording an agreement", error);
    return { ok: false, message: "That didn’t go through. Check your connection and try again." };
  }
  redirect("/deardiary");
}

/**
 * Deletes every page, then the account. In that order, so a failure halfway leaves an
 * account that can try again and never pages that nobody can reach.
 */
export async function deleteEverything(): Promise<SaveResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "You’ve been signed out. Sign in again first." };

  try {
    await removeEverything(userId);
  } catch (error) {
    logFailure("Deleting a diary", error);
    return { ok: false, message: "Nothing was deleted: the diary couldn’t be reached. Try again." };
  }
  try {
    const clerk = await clerkClient();
    await clerk.users.deleteUser(userId);
  } catch (error) {
    logFailure("Deleting an account", error);
    return { ok: false, message: "Your pages are deleted, but your account isn’t yet. Try again." };
  }
  return { ok: true };
}
