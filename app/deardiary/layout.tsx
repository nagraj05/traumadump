import type { Metadata } from "next";
import "./theme.css";
import { ThemeRoot } from "./theme";

// People's diaries are not for search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DiaryLayout({ children }: LayoutProps<"/deardiary">) {
  return (
    <div className="diary">
      <ThemeRoot />
      {children}
    </div>
  );
}
