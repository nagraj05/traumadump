"use client";

import type { Ref } from "react";
import "../note.css";

/** Asks what to do with unsaved words. Open it with showModal(). */
export function LeaveDialog({
  ref,
  saving,
  error,
  onSave,
  onDiscard,
  onStay,
}: {
  ref: Ref<HTMLDialogElement>;
  saving: boolean;
  error: string | null;
  onSave: () => void;
  onDiscard: () => void;
  onStay: () => void;
}) {
  return (
    <dialog
      ref={ref}
      aria-labelledby="leave-title"
      aria-describedby="leave-text"
      onClick={(e) => {
        // The dialog's own box is only hit outside the note, on the backdrop.
        if (e.target === e.currentTarget) onStay();
      }}
      className="leave-dialog m-auto w-[min(88vw,27rem)] overflow-visible bg-transparent text-[#17237a]"
    >
      <div className="leave-note">
        <span aria-hidden className="leave-tape" />
        <div className="leave-paper px-8 pt-14 pb-10 sm:px-11">
          <h2 id="leave-title" className="font-hand text-[3.6rem] leading-[0.85]">
            Wait, this isn’t saved!
          </h2>
          <svg aria-hidden viewBox="0 0 250 40" className="mt-1 w-56 overflow-visible">
            <path
              d="M3 22 C30 12 44 30 68 20 S108 14 130 22 S172 28 200 17"
              pathLength={1}
              fill="none"
              stroke="#c9252b"
              strokeWidth={3}
              strokeLinecap="round"
              className="leave-scribble"
            />
            <g transform="translate(201 16) rotate(18)">
              <path d="M0 0 L3 -9 L8 -5 Z" fill="#17237a" />
              <path d="M3 -9 L20 -36 L27 -31 L8 -5 Z" fill="#e5484d" />
              <path d="M20 -36 L23 -41 Q28 -42 30 -36 L27 -31 Z" fill="#17237a" />
            </g>
          </svg>
          <p id="leave-text" className="mt-3 text-lg leading-snug">
            Your new words will be lost if you go now.
          </p>
          {error && (
            <p role="alert" className="mt-4 font-bold text-[#a3151b]">
              {error}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="leave-save cursor-pointer bg-ink px-7 py-3.5 text-lg font-bold text-white disabled:cursor-default disabled:opacity-70"
            >
              {saving ? "Saving…" : "Save and leave"}
            </button>
            <button
              type="button"
              onClick={onStay}
              className="cursor-pointer py-2 text-lg font-bold decoration-2 underline-offset-[6px] hover:underline"
            >
              Keep writing
            </button>
          </div>
          <button
            type="button"
            onClick={onDiscard}
            disabled={saving}
            className="mt-5 cursor-pointer py-1 font-medium text-[#a3151b] underline-offset-4 enabled:hover:underline disabled:cursor-default disabled:opacity-50"
          >
            Leave without saving
          </button>
        </div>
      </div>
    </dialog>
  );
}
