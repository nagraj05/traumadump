import type { Metadata, Viewport } from "next";
import "./theme.css";
import { ThemeRoot } from "./theme";
import { Tips } from "./tips";

// People's diaries are not for search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export const viewport: Viewport = {
  // Lets the phone's bottom bar know where the rounded corners and home line are.
  viewportFit: "cover",
  // On Android the page shrinks for the keyboard, so the bar rides on top of it.
  interactiveWidget: "resizes-content",
};

export default function DiaryLayout({ children }: LayoutProps<"/deardiary">) {
  return (
    <div className="diary">
      <ThemeRoot />
      {children}
      <Tips />
    </div>
  );
}
