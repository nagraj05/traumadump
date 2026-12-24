import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { listWrittenDates } from "../../_lib/entries";
import { PageLoader } from "../page-loader";
import { Backdrop } from "../scenes";
import { Me } from "./me";

export const metadata: Metadata = { title: "Your page" };

export default function MePage() {
  return (
    <main className="isolate min-h-svh bg-desk text-desk-text">
      <Backdrop />
      <Suspense fallback={<PageLoader surface="ink" label="Finding your name…" />}>
        <Owned />
      </Suspense>
    </main>
  );
}

async function Owned() {
  const { userId } = await auth();
  if (!userId) redirect("/");
  return <Me written={await listWrittenDates(userId)} />;
}
