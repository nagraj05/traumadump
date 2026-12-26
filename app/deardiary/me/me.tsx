"use client";

import { useClerk } from "@clerk/nextjs";
import { PageLoader } from "../page-loader";
import { useOwner } from "../use-owner";
import { OwnerPage } from "./owner-page";
import { useDeleteEverything } from "./use-delete-everything";

/** Connects the page to the signed-in Clerk account. */
export function Me({ written }: { written: string[] }) {
  const signedIn = useOwner();
  const { openUserProfile } = useClerk();
  const deleteEverything = useDeleteEverything();

  if (!signedIn) return <PageLoader surface="ink" label="Finding your name…" />;
  return (
    <OwnerPage
      owner={signedIn.owner}
      written={written}
      onChange={signedIn.change}
      onSecurity={() =>
        // Clerk's own delete button would leave the pages behind, so ours replaces it.
        openUserProfile({
          appearance: { elements: { profileSection__danger: { display: "none" } } },
        })
      }
      onDelete={deleteEverything}
    />
  );
}
