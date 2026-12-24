import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { listWrittenDates } from "../_lib/entries";
import { OwnerBadge } from "./badge";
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

  return (
    <Shelf written={await listWrittenDates(userId)}>
      <OwnerBadge />
    </Shelf>
  );
}
