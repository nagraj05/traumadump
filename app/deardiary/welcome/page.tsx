import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { hasAgreed, listWrittenDates } from "../../_lib/entries";
import { agree } from "../actions";
import { PageLoader } from "../page-loader";
import { Backdrop } from "../scenes";
import { Welcome } from "./welcome";

export const metadata: Metadata = { title: "Before you start" };

export default function WelcomePage() {
  return (
    <main className="isolate min-h-svh bg-desk text-desk-text">
      <Backdrop />
      <Suspense fallback={<PageLoader surface="ink" label="Opening the cover…" />}>
        <Newcomer />
      </Suspense>
    </main>
  );
}

async function Newcomer() {
  const { userId } = await auth();
  if (!userId) redirect("/");
  if (await hasAgreed(userId)) redirect("/deardiary");
  return <Welcome pages={(await listWrittenDates(userId)).length} agree={agree} />;
}
