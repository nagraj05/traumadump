import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { parseDateKey } from "../../_lib/dates";
import { loadEntry } from "../../_lib/entries";
import { savePage } from "../actions";
import { PageLoader } from "../page-loader";
import { PageEditor } from "./page-editor";

export const metadata: Metadata = { title: "Dear diary" };

export default function DayPage({ params }: PageProps<"/deardiary/[date]">) {
  return (
    <Suspense fallback={<PageLoader label="Finding your page…" />}>
      {params.then(({ date }) => (
        <Day date={date} />
      ))}
    </Suspense>
  );
}

async function Day({ date }: { date: string }) {
  const { userId } = await auth();
  if (!userId) redirect("/");
  if (!parseDateKey(date)) notFound();

  return (
    <PageEditor
      key={`${userId}:${date}`}
      date={date}
      initial={await loadEntry(userId, date)}
      save={savePage}
    />
  );
}
