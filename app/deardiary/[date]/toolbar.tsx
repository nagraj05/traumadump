"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { chooseDock, DOCKS, useDock, type Dock } from "./dock";
import { Icon } from "./icons";
import { FONTS, HIGHLIGHTS, INKS, SIZES } from "./palette";

type Tray = "font" | "ink" | "highlight" | "move";

/** Tips open away from the edge the tools are on. */
const TIP_SIDE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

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
      className={`grid h-9 min-w-8 cursor-pointer place-items-center rounded-[0.8rem_0.65rem_0.75rem_0.7rem] px-1.5 font-medium outline-offset-0 transition-colors disabled:cursor-default disabled:opacity-35 sm:min-w-9 sm:px-2 ${
        active ? "bg-ink text-paper" : "text-ink enabled:hover:bg-ink-pale"
      } ${className}`}
      {...props}
    />
  );
}

export function Toolbar({ editor }: { editor: Editor }) {
  const [tray, setTray] = useState<Tray | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLButtonElement>(null);
  const dock = useDock();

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
      data-tip={label}
      aria-expanded={tray === name}
      active={tray === name}
      onClick={() => setTray(tray === name ? null : name)}
    >
      {face}
    </Tool>
  );

  const font = FONTS.find((f) => f.value === state.font) ?? FONTS[0];
  const ink = INKS.find((i) => i.value === state.ink)?.swatch ?? state.ink ?? INKS[0].swatch;

  const divider = <span aria-hidden className="tools-divider mx-1.5 hidden h-5 w-px shrink-0 bg-rule-line md:block" />;

  // In the row on wide screens. On phones they move into the font tray, to leave room.
  const formats = (
    <>
      <Tool aria-label="Bold" data-tip="Bold" data-tip-keys="Ctrl B" aria-pressed={state.bold} active={state.bold} onClick={() => run().toggleBold().run()}>
        <b>B</b>
      </Tool>
      <Tool aria-label="Italic" data-tip="Italic" data-tip-keys="Ctrl I" aria-pressed={state.italic} active={state.italic} onClick={() => run().toggleItalic().run()}>
        <i className="font-serif">I</i>
      </Tool>
      <Tool aria-label="Underline" data-tip="Underline" data-tip-keys="Ctrl U" aria-pressed={state.underline} active={state.underline} onClick={() => run().toggleUnderline().run()}>
        <u className="underline-offset-2">U</u>
      </Tool>
      <Tool aria-label="List" data-tip="List" data-tip-keys="Ctrl Shift 8" aria-pressed={state.bullets} active={state.bullets} onClick={() => run().toggleBulletList().run()}>
        <Icon name="list" />
      </Tool>
    </>
  );

  return (
    <div ref={root} role="group" aria-label="Writing tools" data-tip-side={TIP_SIDE[dock]} className="md:relative">
      <div className="tools-row flex items-center gap-0.5 rounded-[1.3rem_1.05rem_1.25rem_1.1rem] bg-surface max-md:*:h-11 max-md:*:min-w-0 max-md:*:flex-1 md:p-1.5 md:shadow-[0_0_0_1.5px_var(--rule-line),0_8px_18px_-10px_rgb(15_26_92/0.45)]">
        {trayButton(
          "font",
          "Font and size",
          <span className="flex items-center gap-1.5">
            <span
              className="leading-none whitespace-nowrap"
              style={{ fontFamily: font.value, fontSize: `calc(${font.sample} * 0.82)` }}
            >
              <span className="tools-font-short sm:hidden">Aa</span>
              <span className="tools-font-long hidden sm:inline">{font.label}</span>
            </span>
            <span className="tools-font-long hidden sm:inline">
              <Icon name="down" />
            </span>
          </span>,
        )}
        {trayButton(
          "ink",
          "Ink colour",
          <i
            className="size-5 rounded-[48%_52%_45%_55%/55%_47%_53%_45%] ring-2 ring-white"
            style={{ background: ink }}
          />,
        )}
        {trayButton(
          "highlight",
          "Highlighter",
          <span className="relative grid place-items-center pb-1">
            <Icon name="marker" />
            <i
              className="absolute -bottom-0.5 h-1.5 w-5 rounded-full"
              style={{ background: state.highlight ?? HIGHLIGHTS[0].value }}
            />
          </span>,
        )}
        {divider}
        <span className="hidden md:contents">{formats}</span>
        {divider}
        <Tool aria-label="Undo" data-tip="Undo" data-tip-keys="Ctrl Z" disabled={!state.canUndo} onClick={() => run().undo().run()}>
          <Icon name="undo" />
        </Tool>
        <Tool aria-label="Redo" data-tip="Redo" data-tip-keys="Ctrl Shift Z" disabled={!state.canRedo} onClick={() => run().redo().run()}>
          <Icon name="redo" />
        </Tool>
        {divider}
        <Tool
          ref={mover}
          aria-label="Move toolbar"
          data-tip="Move toolbar"
          aria-expanded={tray === "move"}
          active={tray === "move"}
          className="max-md:hidden"
          onClick={() => setTray(tray === "move" ? null : "move")}
        >
          <DockIcon dock={dock} />
        </Tool>
      </div>

      {tray && (
        <div
          // A side bar's menu runs across, so its tips go above rather than over the next choice.
          data-tip-side={dock === "top" ? "bottom" : "top"}
          className={`tools-tray absolute rounded-[1.1rem_0.85rem_1.15rem_0.9rem] bg-surface p-2.5 z-10 max-md:inset-x-0 max-md:bottom-full max-md:mb-2 max-md:max-h-[calc(100dvh-var(--keyboard,0px)-7rem)] max-md:overflow-y-auto md:top-full md:mt-2 md:w-max md:max-w-full shadow-[0_0_0_1.5px_var(--rule-line),0_22px_40px_-16px_rgb(15_26_92/0.55)] ${
            tray === "move" ? "tools-tray-move md:right-0" : "md:left-0"
          }`}
        >
          {tray === "font" && (
            <>
              <div className="mb-2 flex gap-1 border-b border-rule-line pb-2 *:h-11 *:flex-1 md:hidden">
                {formats}
              </div>
              <div className="grid grid-cols-2 gap-x-1 max-md:*:h-11 md:flex md:flex-col">
                {FONTS.map((f) => (
                  <Tool
                    key={f.label}
                    aria-pressed={state.font === f.value}
                    active={state.font === f.value}
                    className="w-full justify-items-start px-3!"
                    style={{ fontFamily: f.value, fontSize: `calc(${f.sample} * 0.88)` }}
                    onClick={() => run().setFontFamily(f.value).run()}
                  >
                    {f.label}
                  </Tool>
                ))}
              </div>
              <div className="mt-2 flex gap-0.5 max-md:*:h-11 max-md:*:flex-1 border-t border-rule-line pt-2 text-sm">
                {SIZES.map((s) => (
                  <Tool
                    key={s.label}
                    aria-pressed={state.size === s.value}
                    active={state.size === s.value}
                    className="px-3!"
                    onClick={() =>
                      s.value ? run().setFontSize(s.value).run() : run().unsetFontSize().run()
                    }
                  >
                    {s.label}
                  </Tool>
                ))}
              </div>
            </>
          )}

          {tray === "move" && (
            <div role="group" aria-label="Toolbar position" className="flex gap-0.5 text-sm max-md:hidden">
              {DOCKS.map((place) => (
                <Tool
                  key={place}
                  aria-pressed={dock === place}
                  active={dock === place}
                  className="h-auto! w-16 gap-1 py-2 capitalize"
                  onClick={() => {
                    chooseDock(place);
                    setTray(null);
                    // This menu is gone now, so keyboard users go back to its button.
                    if (root.current?.contains(document.activeElement)) mover.current?.focus();
                  }}
                >
                  <DockIcon dock={place} />
                  {place}
                </Tool>
              ))}
            </div>
          )}

          {tray === "ink" && (
            <div className="flex max-md:justify-between">
              {INKS.map((i) => (
                <Swatch
                  key={i.label}
                  label={i.label}
                  color={i.swatch}
                  picked={state.ink === i.value}
                  onClick={() => (i.value ? run().setColor(i.value).run() : run().unsetColor().run())}
                />
              ))}
            </div>
          )}

          {tray === "highlight" && (
            <div className="flex items-center max-md:justify-between">
              {HIGHLIGHTS.map((h) => (
                <Swatch
                  key={h.label}
                  label={h.label}
                  color={h.value}
                  picked={state.highlight === h.value}
                  onClick={() => run().setHighlight({ color: h.value }).run()}
                />
              ))}
              <Tool
                disabled={!state.highlight}
                className="ml-1 px-3! text-sm"
                onClick={() => run().unsetHighlight().run()}
              >
                Remove
              </Tool>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const EDGES: Record<Dock, string> = {
  top: "M7 8.500H17",
  bottom: "M7 15.500H17",
  left: "M7.500 8.500V15.500",
  right: "M16.500 8.500V15.500",
};

/** A small page with a bar along the edge where the tools sit. */
function DockIcon({ dock }: { dock: Dock }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeLinecap="round">
      <path
        d="M4 4.500C9 4 15 4 20 4.500C20.500 9 20.500 15 20 19.500C15 20 9 20 4 19.500C3.500 15 3.500 9 4 4.500Z"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <path d={EDGES[dock]} strokeWidth={3.2} />
    </svg>
  );
}

function Swatch({
  label,
  color,
  picked,
  onClick,
}: {
  label: string;
  color: string;
  picked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-tip={label}
      aria-pressed={picked}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="group grid size-10 cursor-pointer place-items-center rounded-full outline-offset-0 max-md:h-11"
    >
      <span
        className="size-6 rounded-[48%_52%_45%_55%/55%_47%_53%_45%] ring-ink ring-offset-2 ring-offset-surface transition-[scale] group-hover:scale-115 group-aria-pressed:ring-2"
        style={{ background: color }}
      />
    </button>
  );
}
