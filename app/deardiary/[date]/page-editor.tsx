"use client";

import Highlight from "@tiptap/extension-highlight";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { parseDateKey, toDateKey } from "../../_lib/dates";
import { gsap, MOTION_OK, useGSAP } from "../../_lib/gsap";
import { useToday } from "../../_lib/use-today";
import type { SaveResult } from "../actions";
import { MONTHS } from "../months";
import { useScramble } from "../scramble";
import { useDock } from "./dock";
import { pageFonts } from "./fonts";
import { Icon } from "./icons";
import { LeaveDialog } from "./leave-dialog";
import "../thumb-bar.css";
import "./page-editor.css";
import { ScatteredWords } from "./scattered-words";
import { Toolbar } from "./toolbar";
import { useAboveKeyboard } from "./use-above-keyboard";
import { WandButton } from "./wand-button";

// Room to leave around the caret, so the header or the phone's bottom bar never hides it.
const CLEAR = { top: 80, right: 0, bottom: 110, left: 0 };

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
  const bar = useRef<HTMLDivElement>(null);
  // Counts edits, so typing during a save still leaves the page unsaved.
  const edits = useRef(0);
  const saving = useRef(false);
  const lastSaved = useRef(initial);
  const leaveDialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [status, setStatus] = useState<Status>("saved");
  const [everSaved, setEverSaved] = useState(initial !== null);
  const [error, setError] = useState<string | null>(null);

  // Pages from past days can open with their words scattered, for those who switched it on.
  const today = useToday();
  const scramble = useScramble();
  const [words, setWords] = useState<"scattered" | "settling" | "settled">("scattered");
  const covered =
    scramble === "on" &&
    initial !== null &&
    today !== null &&
    dateKey < toDateKey(today) &&
    words !== "settled";
  const settle = useCallback(() => setWords("settling"), []);
  const settled = useCallback(() => setWords("settled"), []);
  // This page is kept in memory after leaving; coming back scatters it again.
  useEffect(() => () => setWords("scattered"), []);

  const dock = useDock();
  useAboveKeyboard(bar);

  const date = parseDateKey(dateKey)!;
  const month = MONTHS[date.getMonth()];

  const editor = useEditor({
    extensions,
    content: initial,
    immediatelyRender: false,
    editorProps: {
      attributes: { "aria-label": "Diary entry", role: "textbox", "aria-multiline": "true" },
      scrollThreshold: CLEAR,
      scrollMargin: CLEAR,
    },
    onUpdate: () => {
      edits.current += 1;
      setStatus("unsaved");
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!covered, false);
    if (covered) return;
    if (words !== "settled") editor.commands.focus("end");
    // Just read: leave the page where it is, and a phone's keyboard down.
    else if (window.matchMedia("(pointer: fine)").matches) {
      editor.commands.focus("end", { scrollIntoView: false });
    }
  }, [editor, covered, words]);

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
      data-dock={dock}
      className={`entry ${pageFonts} flex min-h-svh flex-col bg-paper`}
    >
      <header className="z-10 bg-paper md:sticky md:top-0 text-ink" style={{ borderTop: `5px solid ${month.cover}` }}>
        <div
          ref={bar}
          className="thumb-bar items-center md:grid md:grid-cols-[1fr_auto] md:gap-x-4 md:gap-y-2 md:px-[4vw] md:py-2.5 lg:grid-cols-[1fr_auto_1fr]"
        >
          <Link
            href="/deardiary"
            onNavigate={(e) => {
              if (status === "saved") return;
              e.preventDefault();
              leaveDialog.current?.showModal();
            }}
            aria-label="Shelf"
            className="group flex w-fit shrink-0 items-center gap-2.5 font-bold max-md:size-11 max-md:justify-center"
          >
            <span className="grid size-9 place-items-center rounded-[48%_52%_45%_55%/55%_47%_53%_45%] bg-ink-pale transition-transform group-hover:-translate-x-1">
              <Icon name="back" />
            </span>
            <span className="max-md:hidden">Shelf</span>
          </Link>

          <div className="tools max-md:flex-1 md:order-last md:col-span-2 md:min-h-12 md:justify-self-center lg:order-none lg:col-span-1">
            {editor && !covered && <Toolbar editor={editor} />}
            {covered && <WandButton waving={words === "settling"} onWave={settle} />}
          </div>

          <button
            type="button"
            onClick={() => void saveNow()}
            disabled={!editor || status !== "unsaved"}
            className={`${covered ? "hidden" : "flex"} h-9 shrink-0 items-center justify-center gap-1.5 justify-self-end lg:col-start-3 max-md:h-11 max-md:min-w-[4.75rem] font-bold transition-colors ${
              status === "saved"
                ? "px-1"
                : "cursor-pointer rounded-[1.1rem_0.85rem_1rem_0.9rem] bg-ink px-4 text-paper md:px-5 enabled:hover:opacity-85 disabled:cursor-default disabled:opacity-70"
            }`}
          >
            {status === "saving" && "Saving…"}
            {status === "unsaved" && "Save"}
            {/* Holds its place in the phone's bar until there is something to save. */}
            {status === "saved" && !everSaved && <span className="opacity-45 md:hidden">Save</span>}
            {status === "saved" && everSaved && (
              <>
                <Icon name="check" /> Saved
              </>
            )}
          </button>
          <span role="status" className="sr-only">
            {status === "unsaved" ? "Not saved yet" : status === "saved" && everSaved ? "Saved" : ""}
          </span>
          {error && (
            <p
              role="alert"
              className="bg-[#c9252b] px-4 py-2 font-medium text-white max-md:absolute max-md:inset-x-0 max-md:bottom-full max-md:mb-2 max-md:rounded-[1.1rem_0.85rem_1.15rem_0.9rem] md:order-last md:col-span-full md:-mx-[4vw] md:-mb-2.5 md:px-[4vw]"
            >
              {error}
            </p>
          )}
        </div>
      </header>

      <main
        className="ruled flex-1 overflow-x-clip pt-[calc(var(--rule)*2)] pr-[5vw] pb-[calc(var(--rule)*3)] max-md:pb-[calc(env(safe-area-inset-bottom)+7rem)] pl-(--margin-x)"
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
        <div className="relative max-w-[46rem]">
          <EditorContent
            editor={editor}
            className={`entry-body text-ink ${covered ? "opacity-0" : ""}`}
          />
          {editor && covered && (
            <ScatteredWords settling={words === "settling"} onSettle={settle} onSettled={settled} />
          )}
        </div>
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
