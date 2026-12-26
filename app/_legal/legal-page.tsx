import Link from "next/link";
import type { ReactNode } from "react";
import { parseDateKey } from "../_lib/dates";
import { CONTACT_EMAIL } from "./details";
import { LegalLinks } from "./legal-links";

export function LegalPage({
  title,
  version,
  children,
}: {
  title: string;
  /** The day it last changed, as YYYY-MM-DD. */
  version: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-svh bg-paper px-[6vw] py-[max(1.5rem,4vh)] text-[#17237a]">
      <div className="mx-auto max-w-[40rem]">
        <Link href="/" className="py-2 font-bold underline-offset-4 hover:underline">
          traumadump
        </Link>
        <h1 className="mt-10 text-4xl leading-none font-bold tracking-[-0.035em] text-ink sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-sm">Last updated {longDate(version)}</p>
        <div className="mt-10 space-y-4 text-lg leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:leading-tight [&_h2]:font-bold [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_table]:w-full [&_table]:text-left [&_table]:text-base [&_td]:border-t [&_td]:border-rule-line [&_td]:py-2.5 [&_td]:align-top [&_th]:py-2.5 [&_th]:pr-4 [&_tbody_th]:w-[38%] [&_tbody_th]:border-t [&_tbody_th]:border-rule-line [&_tbody_th]:align-top [&_tbody_th]:font-bold">
          {children}
        </div>
        <footer className="mt-16 border-t border-rule-line pt-5 font-medium">
          <LegalLinks />
        </footer>
      </div>
    </main>
  );
}

const longDate = (key: string) =>
  parseDateKey(key)!.toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });

export function Contact() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}
