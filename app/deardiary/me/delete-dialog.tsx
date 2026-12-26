"use client";

import { useState, type RefObject } from "react";
import type { SaveResult } from "../actions";
import "../note.css";

/** Asks once more before deleting the diary and the account. Open it with showModal(). */
export function DeleteDialog({
  ref,
  pages,
  onDelete,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  pages: number;
  onDelete: () => Promise<SaveResult>;
}) {
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = typed.trim().toLowerCase() === "delete";

  return (
    <dialog
      ref={ref}
      aria-labelledby="delete-title"
      aria-describedby="delete-text"
      onCancel={(e) => {
        if (deleting) e.preventDefault();
      }}
      onClose={() => {
        setTyped("");
        setError(null);
      }}
      className="leave-dialog m-auto w-[min(88vw,27rem)] overflow-visible bg-transparent text-[#17237a]"
    >
      <div className="leave-note">
        <span aria-hidden className="leave-tape" />
        <form
          className="leave-paper px-8 pt-12 pb-9 sm:px-11"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!ready || deleting) return;
            setDeleting(true);
            setError(null);
            const result = await onDelete().catch(
              (): SaveResult => ({
                ok: false,
                message: "Couldn’t reach the diary, so it may not be deleted. Try again.",
              }),
            );
            // On success the page is already on its way out.
            if (!result.ok) {
              setError(result.message);
              setDeleting(false);
            }
          }}
        >
          <h2 id="delete-title" className="font-hand text-[3.2rem] leading-[0.85]">
            Delete everything?
          </h2>
          <p id="delete-text" className="mt-4 leading-snug">
            {pages > 0 &&
              `This deletes ${pages === 1 ? "the page" : `all ${pages} pages`} you’ve written. `}
            {pages > 0 ? "Your account goes too. " : "This deletes your account. "}
            It can’t be undone
            {pages > 0 && ", so download your diary first if you might want it"}.
          </p>
          <label className="mt-5 block font-bold">
            Type “delete” to confirm
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={deleting}
              className="mt-1 w-full border-b-2 border-[#17237a]/50 bg-transparent py-1 font-hand text-3xl font-normal outline-none! focus:border-[#a3151b]"
            />
          </label>
          {error && (
            <p role="alert" className="mt-4 font-bold text-[#a3151b]">
              {error}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="submit"
              disabled={!ready || deleting}
              className="leave-save is-danger cursor-pointer bg-[#c9252b] px-6 py-3 font-bold text-white disabled:cursor-default disabled:opacity-50"
            >
              {deleting ? "Deleting…" : "Delete it all"}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => ref.current?.close()}
              className="cursor-pointer py-2 font-bold decoration-2 underline-offset-[6px] enabled:hover:underline disabled:opacity-50"
            >
              Keep my diary
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
