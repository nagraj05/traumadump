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
import { Icon } from "./icons";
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
      <header className="sticky top-0 z-10 bg-paper text-ink" style={{ borderTop: `5px solid ${month.cover}` }}>
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-[4vw] py-2.5 lg:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/deardiary"
            onNavigate={(e) => {
              if (status === "saved") return;
              e.preventDefault();
              leaveDialog.current?.showModal();
            }}
            className="group flex w-fit items-center gap-2.5 font-bold"
          >
            <span className="grid size-9 place-items-center rounded-[48%_52%_45%_55%/55%_47%_53%_45%] bg-ink-pale transition-transform group-hover:-translate-x-1">
              <Icon name="back" />
            </span>
            Shelf
          </Link>

          <div className="order-last col-span-2 min-h-12 justify-self-center lg:order-none lg:col-span-1">
            {editor && <Toolbar editor={editor} />}
          </div>

          <button
            type="button"
            onClick={() => void saveNow()}
            disabled={!editor || status !== "unsaved"}
            className={`flex h-9 items-center gap-1.5 justify-self-end font-bold transition-colors ${
              status === "saved"
                ? "px-1"
                : "cursor-pointer rounded-[1.1rem_0.85rem_1rem_0.9rem] bg-ink px-5 text-paper enabled:hover:opacity-85 disabled:cursor-default disabled:opacity-70"
            }`}
          >
            {status === "saving" && "Saving…"}
            {status === "unsaved" && "Save"}
            {status === "saved" && everSaved && (
              <>
                <Icon name="check" /> Saved
              </>
            )}
          </button>
          <span role="status" className="sr-only">
            {status === "unsaved" ? "Not saved yet" : status === "saved" && everSaved ? "Saved" : ""}
          </span>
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
