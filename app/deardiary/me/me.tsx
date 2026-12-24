"use client";

import { useClerk } from "@clerk/nextjs";
import { PageLoader } from "../page-loader";
import { useOwner } from "../use-owner";
import { OwnerPage } from "./owner-page";

/** Connects the page to the signed-in Clerk account. */
export function Me({ written }: { written: string[] }) {
  const signedIn = useOwner();
  const { signOut, openUserProfile } = useClerk();

  if (!signedIn) return <PageLoader surface="ink" label="Finding your name…" />;
  return (
    <OwnerPage
      owner={signedIn.owner}
      written={written}
      onChange={signedIn.change}
      onSecurity={() => openUserProfile()}
      onSignOut={() => signOut({ redirectUrl: "/" })}
    />
  );
}
