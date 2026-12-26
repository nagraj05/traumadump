"use client";

import { useActionState, useRef, type ReactNode } from "react";
import type { SaveResult } from "../actions";
import { DeleteDialog } from "../me/delete-dialog";
import { useDeleteEverything } from "../me/use-delete-everything";
import { SignOutButton } from "../sign-out";

/** Asks for the person's age and agreement before the diary opens. */
export function Welcome({
  pages,
  agree,
}: {
  /** Above zero when someone who already writes here is asked again. */
  pages: number;
  agree: (previous: SaveResult | null, form: FormData) => Promise<SaveResult>;
}) {
  const [result, action, pending] = useActionState(agree, null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const deleteEverything = useDeleteEverything();

  return (
    <div className="mx-auto flex min-h-svh max-w-[32rem] flex-col px-[5vw] py-6">
      <header className="on-scene flex justify-end">
        <SignOutButton />
      </header>

      <div className="my-auto py-6">
        <section className="rounded-[1.1rem_0.8rem_1.2rem_0.9rem] bg-paper p-2 text-ink shadow-[0_24px_50px_-18px_rgb(6_10_40/0.6)]">
          <form
            action={action}
            className="rounded-[0.8rem_0.55rem_0.85rem_0.6rem] border-2 border-ink p-5 sm:p-7"
          >
            <h1 className="font-hand text-[3.2rem] leading-[0.9]">
              {pages > 0 ? "One thing before you write" : "Before you start"}
            </h1>
            <p className="mt-3 leading-snug">
              Your pages are encrypted, but this isn’t a crisis service: nobody is watching what you
              write. If you’re in danger, call your local emergency number or visit{" "}
              <a
                href="https://findahelpline.com"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                findahelpline.com
              </a>
              .
            </p>

            <div className="mt-5 space-y-3">
              <Tick name="adult">I am 18 or older.</Tick>
              <Tick name="terms">
                I agree to the <NewTab href="/terms">terms</NewTab>, and to my diary being stored as
                the <NewTab href="/privacy">privacy page</NewTab> describes.
              </Tick>
            </div>

            {result && !result.ok && (
              <p role="alert" className="mt-4 font-bold text-red-text">
                {result.message}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="mt-6 cursor-pointer rounded-[1.1rem_0.85rem_1rem_0.9rem] bg-ink px-6 py-3 font-bold text-paper enabled:hover:opacity-85 disabled:opacity-70"
            >
              {pending ? "Opening…" : "Open my diary"}
            </button>
          </form>
        </section>

        <p className="on-scene mt-5 flex flex-wrap gap-x-6 text-sm font-medium">
          {pages > 0 && (
            // A file, not a page.
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a href="/deardiary/download" className="py-1 underline underline-offset-4">
              Download my diary
            </a>
          )}
          <button
            type="button"
            onClick={() => deleteDialog.current?.showModal()}
            className="cursor-pointer py-1 underline underline-offset-4"
          >
            {pages > 0 ? "Delete everything" : "Delete my account"}
          </button>
        </p>
      </div>
      <DeleteDialog ref={deleteDialog} pages={pages} onDelete={deleteEverything} />
    </div>
  );
}

function Tick({ name, children }: { name: string; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 leading-snug font-medium">
      <input
        type="checkbox"
        name={name}
        required
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-(--ink) outline-offset-2"
      />
      <span>{children}</span>
    </label>
  );
}

function NewTab({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" className="underline underline-offset-4">
      {children}
    </a>
  );
}
