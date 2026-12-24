"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { EMOJIS, FONTS, HIGHLIGHTS, INKS, SIZES } from "./palette";

type Tray = "font" | "ink" | "highlight" | "emoji";

/** A button that leaves the text selection alone when pressed. */
function Tool({
  active,
  className = "",
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      className={`grid h-11 min-w-11 cursor-pointer place-items-center px-3 text-lg font-medium transition-colors disabled:cursor-default disabled:opacity-40 ${
        active ? "bg-ink text-ink-pale" : "text-ink enabled:hover:bg-ink-pale"
      } ${className}`}
      {...props}
    />
  );
}

export function Toolbar({ editor }: { editor: Editor }) {
  const [tray, setTray] = useState<Tray | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const state = useEditorState({
    editor,
    selector: ({ editor }) => {
      const style = editor.getAttributes("textStyle");
      return {
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        underline: editor.isActive("underline"),
        bullets: editor.isActive("bulletList"),
        font: (style.fontFamily as string | null) ?? FONTS[0].value,
        size: (style.fontSize as string | null) ?? null,
        ink: (style.color as string | null) ?? null,
        highlight: (editor.getAttributes("highlight").color as string | null) ?? null,
        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
      };
    },
  });

  useEffect(() => {
    if (!tray) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setTray(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTray(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [tray]);

  const run = () => editor.chain().focus();
  const trayButton = (name: Tray, label: string, face: ReactNode) => (
    <Tool
      aria-label={label}
      title={label}
      aria-expanded={tray === name}
      active={tray === name}
      onClick={() => setTray(tray === name ? null : name)}
    >
      {face}
    </Tool>
  );

  const font = FONTS.find((f) => f.value === state.font) ?? FONTS[0];
  const ink = INKS.find((i) => i.value === state.ink)?.swatch ?? state.ink ?? INKS[0].swatch;

  return (
    <div ref={root} role="group" aria-label="Writing tools" className="relative">
      <div className="flex flex-wrap items-center gap-1 px-[3vw] py-1.5">
        {trayButton("font", "Font and size", <span className="leading-none" style={{ fontFamily: font.value, fontSize: font.sample }}>{font.label}</span>)}
        {trayButton(
          "ink",
          "Ink colour",
          <span className="flex items-center gap-2">
            Ink <i className="size-4 rounded-full ring-2 ring-white" style={{ background: ink }} />
          </span>,
        )}
        {trayButton(
          "highlight",
          "Highlighter",
          <span
            className="px-1 text-[#17237a]"
            style={{ background: state.highlight ?? HIGHLIGHTS[0].value }}
          >
            Highlight
          </span>,
        )}
        {trayButton("emoji", "Emoji", <span className="text-xl">😊</span>)}
        <span aria-hidden className="mx-1 hidden h-6 w-px bg-rule-line sm:block" />
        <Tool aria-label="Bold" title="Bold" aria-pressed={state.bold} active={state.bold} onClick={() => run().toggleBold().run()}>
          <b>B</b>
        </Tool>
        <Tool aria-label="Italic" title="Italic" aria-pressed={state.italic} active={state.italic} onClick={() => run().toggleItalic().run()}>
          <i className="font-serif">I</i>
        </Tool>
        <Tool aria-label="Underline" title="Underline" aria-pressed={state.underline} active={state.underline} onClick={() => run().toggleUnderline().run()}>
          <u>U</u>
        </Tool>
        <Tool aria-pressed={state.bullets} active={state.bullets} onClick={() => run().toggleBulletList().run()}>
          List
        </Tool>
        <span aria-hidden className="mx-1 hidden h-6 w-px bg-rule-line sm:block" />
        <Tool disabled={!state.canUndo} onClick={() => run().undo().run()}>
          Undo
        </Tool>
        <Tool disabled={!state.canRedo} onClick={() => run().redo().run()}>
          Redo
        </Tool>
      </div>

      {tray && (
        <div className="absolute inset-x-0 top-full max-h-[55svh] overflow-y-auto border-y border-rule-line bg-surface px-[3vw] py-3 shadow-[0_18px_30px_-18px_rgb(15_26_92/0.45)]">
          {tray === "font" && (
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
              <div className="flex flex-wrap gap-1">
                {FONTS.map((f) => (
                  <Tool
                    key={f.label}
                    aria-pressed={state.font === f.value}
                    active={state.font === f.value}
                    style={{ fontFamily: f.value, fontSize: f.sample }}
                    onClick={() => run().setFontFamily(f.value).run()}
                  >
                    {f.label}
                  </Tool>
                ))}
              </div>
              <div className="flex gap-1">
                {SIZES.map((s) => (
                  <Tool
                    key={s.label}
                    aria-pressed={state.size === s.value}
                    active={state.size === s.value}
                    onClick={() =>
                      s.value ? run().setFontSize(s.value).run() : run().unsetFontSize().run()
                    }
                  >
                    {s.label}
                  </Tool>
                ))}
              </div>
            </div>
          )}

          {tray === "ink" && (
            <div className="flex flex-wrap gap-1">
              {INKS.map((i) => (
                <Tool
                  key={i.label}
                  aria-pressed={state.ink === i.value}
                  active={state.ink === i.value}
                  onClick={() => (i.value ? run().setColor(i.value).run() : run().unsetColor().run())}
                >
                  <span className="flex items-center gap-2">
                    <i className="size-5 rounded-full ring-2 ring-white" style={{ background: i.swatch }} />
                    {i.label}
                  </span>
                </Tool>
              ))}
            </div>
          )}

          {tray === "highlight" && (
            <div className="flex flex-wrap gap-1">
              {HIGHLIGHTS.map((h) => (
                <Tool
                  key={h.label}
                  aria-pressed={state.highlight === h.value}
                  active={state.highlight === h.value}
                  onClick={() => run().setHighlight({ color: h.value }).run()}
                >
                  <span className="px-2 text-[#17237a]" style={{ background: h.value }}>
                    {h.label}
                  </span>
                </Tool>
              ))}
              <Tool disabled={!state.highlight} onClick={() => run().unsetHighlight().run()}>
                Remove
              </Tool>
            </div>
          )}

          {tray === "emoji" &&
            EMOJIS.map(({ group, items }) => (
              <div key={group} role="group" aria-label={group} className="mb-3 last:mb-0">
                <p className="mb-1 font-medium text-ink/75">{group}</p>
                <div className="flex flex-wrap">
                  {items.map(([emoji, name]) => (
                    <button
                      key={name}
                      type="button"
                      aria-label={name}
                      title={name}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => run().insertContent(emoji).run()}
                      className="grid size-11 cursor-pointer place-items-center text-2xl hover:bg-ink-pale"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
