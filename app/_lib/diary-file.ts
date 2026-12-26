import type { JSONContent } from "@tiptap/react";
import { FONTS, HIGHLIGHTS, INKS } from "../deardiary/[date]/palette";
import { parseDateKey } from "./dates";

// Turns a diary into one web page that opens anywhere, with nothing to load. Only what
// the editor can make is written out, and everything else is dropped or escaped: the
// stored document came from a browser, so it could hold anything.

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Stand-ins for the editor's fonts, for computers that don't have them.
const FONT_STACKS: Record<string, string> = {
  Ballpoint: "'Reenie Beanie','Segoe Print','Bradley Hand',cursive",
  Marker: "Caveat,'Segoe Print','Bradley Hand',cursive",
  Typewriter: "'Special Elite','Courier New',monospace",
  Novel: "Newsreader,Georgia,serif",
  Plain: "'Familjen Grotesk',system-ui,sans-serif",
};

function styleOf(attrs: Record<string, unknown> = {}) {
  const styles: string[] = [];
  const font = FONTS.find((f) => f.value === attrs.fontFamily);
  if (font) styles.push(`font-family:${FONT_STACKS[font.label]}`);
  const ink = INKS.find((i) => i.value && i.value === attrs.color);
  if (ink) styles.push(`color:${ink.swatch}`);
  if (attrs.fontSize === "var(--size-small)") styles.push("font-size:.8em");
  if (attrs.fontSize === "var(--size-large)") styles.push("font-size:1.3em");
  return styles.join(";");
}

function mark(html: string, { type, attrs }: { type: string; attrs?: Record<string, unknown> }) {
  switch (type) {
    case "bold":
      return `<b>${html}</b>`;
    case "italic":
      return `<i>${html}</i>`;
    case "underline":
      return `<u>${html}</u>`;
    case "strike":
      return `<s>${html}</s>`;
    case "highlight": {
      const colour = HIGHLIGHTS.find((h) => h.value === attrs?.color) ?? HIGHLIGHTS[0];
      return `<mark style="background:${colour.value}">${html}</mark>`;
    }
    case "textStyle":
      return `<span style="${escape(styleOf(attrs))}">${html}</span>`;
    default:
      return html;
  }
}

function render(node: JSONContent): string {
  if (node.type === "text") return (node.marks ?? []).reduce(mark, escape(String(node.text ?? "")));
  const inside = (node.content ?? []).map(render).join("");
  switch (node.type) {
    case "paragraph":
      return `<p>${inside || "<br>"}</p>`;
    case "bulletList":
      return `<ul>${inside}</ul>`;
    case "orderedList":
      return `<ol>${inside}</ol>`;
    case "listItem":
      return `<li>${inside}</li>`;
    case "hardBreak":
      return "<br>";
    default:
      return inside;
  }
}

export function diaryFile(entries: { date: string; content: JSONContent }[]) {
  const pages = entries.map(({ date, content }) => {
    const heading = parseDateKey(date)!.toLocaleDateString("en", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return `<article><h2><time datetime="${date}">${heading}</time></h2>${render(content)}</article>`;
  });
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Dear diary</title>
<style>
body{margin:0 auto;max-width:42rem;padding:3rem 1.5rem;background:#f4f6f9;color:#2135b8;font:1.3rem/1.6 ${FONT_STACKS.Ballpoint}}
article{padding:2rem 0;border-bottom:2px solid #c3cdea}
h2{margin:0 0 1rem;color:#c9252b;font-size:1.5rem;font-weight:400}
p{margin:0;overflow-wrap:anywhere}
ul,ol{margin:0}
mark{color:inherit;border-radius:.2em}
@media print{body{background:none}article{break-inside:avoid-page}}
</style>
${pages.join("\n")}
</html>
`;
}
