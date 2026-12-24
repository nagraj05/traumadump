import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { listWrittenDates } from "../_lib/entries";
import { OwnerBadge } from "./badge";
import { ownerName } from "./owner-name";
import { PageLoader } from "./page-loader";
import { Backdrop } from "./scenes";
import { Shelf } from "./shelf";

export const metadata: Metadata = { title: "Dear diary" };

export default function DearDiary() {
  return (
    <main className="isolate min-h-svh bg-desk text-desk-text">
      <Backdrop />
      <Suspense fallback={<PageLoader surface="ink" label="Fetching your books…" />}>
        <Diary />
      </Suspense>
    </main>
  );
}

async function Diary() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  const [written, user] = await Promise.all([
    listWrittenDates(userId),
    // Only for the greeting, so the books still open if Clerk doesn't answer.
    currentUser().catch(() => null),
  ]);

  return (
    <Shelf written={written} name={user ? ownerName(user) : ""}>
      <OwnerBadge />
    </Shelf>
  );
}
