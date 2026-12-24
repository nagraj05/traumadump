"use client";

import { useUser } from "@clerk/nextjs";
import { MONTHS } from "./months";

export type Owner = {
  name: string;
  email: string;
  joined: Date | null;
  /** Which month's drawing is on their badge. */
  doodle: number;
};
export type OwnerChange = { penName?: string; doodle?: number };

/** The signed-in person. Pen name and badge live in their Clerk account's metadata. */
export function useOwner() {
  const { user } = useUser();
  if (!user) return null;

  const { penName, doodle } = user.unsafeMetadata;
  const owner: Owner = {
    name: typeof penName === "string" ? penName : (user.firstName ?? ""),
    email: user.primaryEmailAddress?.emailAddress ?? "",
    joined: user.createdAt,
    doodle:
      typeof doodle === "number" && doodle in MONTHS ? doodle : (user.createdAt?.getMonth() ?? 0),
  };
  const change = async (next: OwnerChange) => {
    await user.update({ unsafeMetadata: { ...user.unsafeMetadata, ...next } });
  };
  return { owner, change };
}
