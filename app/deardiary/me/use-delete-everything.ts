"use client";

import { useClerk } from "@clerk/nextjs";
import { deleteEverything } from "../actions";

/** Deletes the diary and the account, then leaves for the landing page. */
export function useDeleteEverything() {
  const { signOut } = useClerk();
  return async () => {
    const result = await deleteEverything();
    if (result.ok) {
      // The account is already gone, so signing out may complain. Leave either way.
      await signOut().catch(() => {});
      // A full load, so nothing of the diary is left in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    }
    return result;
  };
}
