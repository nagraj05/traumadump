"use client";

import Highlight from "@tiptap/extension-highlight";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { parseDateKey } from "../../_lib/dates";
import { gsap, MOTION_OK, useGSAP } from "../../_lib/gsap";
import type { SaveResult } from "../actions";
import { MONTHS } from "../months";
import { pageFonts } from "./fonts";
import { LeaveDialog } from "./leave-dialog";
import "./page-editor.css";
import { Toolbar } from "./toolbar";

const extensions = [
  StarterKit.configure({
    heading: false,
    code: false,
    codeBlock: false,
    blockquote: false,
    horizontalRule: false,
    link: false,
  }),
  TextStyleKit,
  Highlight.configure({ multicolor: true }),
  Placeholder.configure({ placeholder: "Start anywhere." }),
];

type Status = "saved" | "unsaved" | "saving";

export function PageEditor({
  date: dateKey,
  initial,
  save,
}: {
  date: string;
  initial: JSONContent | null;
  save: (date: string, body: string) => Promise<SaveResult>;
}) {
  const root = useRef<HTMLDivElement>(null);
  // Counts edits, so typing during a save still leaves the page unsaved.
  const edits = useRef(0);
  const saving = useRef(false);
  const lastSaved = useRef(initial);
  const leaveDialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [status, setStatus] = useState<Status>("saved");
  const [everSaved, setEverSaved] = useState(initial !== null);
  const [error, setError] = useState<string | null>(null);

  const date = parseDateKey(dateKey)!;
  const month = MONTHS[date.getMonth()];

  const editor = useEditor({
    extensions,
    content: initial,
    autofocus: "end",
    immediatelyRender: false,
    editorProps: { attributes: { "aria-label": "Diary entry", role: "textbox", "aria-multiline": "true" } },
    onUpdate: () => {
      edits.current += 1;
      setStatus("unsaved");
    },
  });

  /** Resolves to true once everything on the page is stored. */
  const saveNow = useCallback(async () => {
    if (!editor || saving.current) return false;
    saving.current = true;
    const version = edits.current;
    setStatus("saving");
    setError(null);

    const content = editor.getJSON();
    const result = await save(dateKey, JSON.stringify(content)).catch(
      (): SaveResult => ({
        ok: false,
        message: "Couldn’t reach the diary. Your words are still here; try again.",
      }),
    );

    saving.current = false;
    if (result.ok) {
      lastSaved.current = content;
      setEverSaved(true);
    } else {
      setError(result.message);
    }
    const allStored = result.ok && version === edits.current;
    setStatus(allStored ? "saved" : "unsaved");
    return allStored;
  }, [dateKey, editor, save]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveNow();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saveNow]);

  useEffect(() => {
    if (status === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  const leave = () => {
    leaveDialog.current?.close();
    router.push("/deardiary");
  };

  const discard = () => {
    // The page stays in memory after leaving, so put back what was last saved.
    editor?.commands.setContent(lastSaved.current, { emitUpdate: false });
    setStatus("saved");
    setError(null);
    leave();
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline()
          .set("[data-intro]", { visibility: "visible" })
          .fromTo(
            "[data-intro]",
            { clipPath: "inset(-20% 100% -20% 0%)" },
            { clipPath: "inset(-20% -5% -20% 0%)", duration: 0.9, ease: "power1.inOut" },
          );
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className={`entry ${pageFonts} flex min-h-svh flex-col bg-paper`}
    >
      <header className="sticky top-0 z-10">
        <div
          className="flex items-center justify-between gap-4 px-[4vw] py-3"
          style={{ background: month.cover, color: month.text }}
        >
          <Link
            href="/deardiary"
            onNavigate={(e) => {
              if (status === "saved") return;
              e.preventDefault();
              leaveDialog.current?.showModal();
            }}
            className="py-2 text-lg font-bold underline-offset-4 hover:underline"
          >
            <span aria-hidden>← </span>Back to the shelf
          </Link>
          <div className="flex items-center gap-4">
            <span role="status" className="hidden font-medium sm:inline">
              {status === "saving" && "Saving…"}
              {status === "unsaved" && "Not saved yet"}
              {status === "saved" && everSaved && "Saved"}
            </span>
            <button
              type="button"
              onClick={() => void saveNow()}
              disabled={!editor || status !== "unsaved"}
              className="h-11 cursor-pointer px-5 text-lg font-bold transition-opacity disabled:cursor-default disabled:opacity-60"
              style={{ background: month.text, color: month.cover }}
            >
              {status === "saving" ? "Saving…" : status === "saved" && everSaved ? "Saved" : "Save page"}
            </button>
          </div>
        </div>
        <div className="min-h-14 border-b border-rule-line bg-surface">
          {editor && <Toolbar editor={editor} />}
        </div>
        {error && (
          <p role="alert" className="bg-[#c9252b] px-[4vw] py-2 font-medium text-white">
            {error}
          </p>
        )}
      </header>

      <main
        className="ruled flex-1 pt-[calc(var(--rule)*2)] pr-[5vw] pb-[calc(var(--rule)*3)] pl-(--margin-x)"
        onClick={(e) => {
          if (e.target === e.currentTarget) editor?.commands.focus("end");
        }}
      >
        <h1
          data-intro
          className="mb-(--rule) w-fit font-hand text-5xl leading-(--rule) text-red-text"
        >
          {date.toLocaleDateString("en", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h1>
        <EditorContent editor={editor} className="entry-body max-w-[46rem] text-ink" />
      </main>

      <LeaveDialog
        ref={leaveDialog}
        saving={status === "saving"}
        error={error}
        onSave={async () => {
          if (await saveNow()) leave();
        }}
        onDiscard={discard}
        onStay={() => {
          leaveDialog.current?.close();
          editor?.commands.focus();
        }}
      />
    </div>
  );
}
