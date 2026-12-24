import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { listWrittenDates } from "../_lib/entries";
import { PageLoader } from "./page-loader";
import { Shelf } from "./shelf";

export const metadata: Metadata = { title: "Dear diary" };

export default function DearDiary() {
  return (
    <main className="min-h-svh bg-ink">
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
      <UserButton />
    </Shelf>
  );
}
