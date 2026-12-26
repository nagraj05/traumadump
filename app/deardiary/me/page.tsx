import type { Metadata } from "next";
import { Suspense } from "react";
import { listWrittenDates } from "../../_lib/entries";
import { PageLoader } from "../page-loader";
import { requireWriter } from "../require-writer";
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
  const userId = await requireWriter();
  return <Me written={await listWrittenDates(userId)} />;
}
