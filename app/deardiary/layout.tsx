import "./theme.css";
import { ThemeRoot } from "./theme";

export default function DiaryLayout({ children }: LayoutProps<"/deardiary">) {
  return (
    <div className="diary">
      <ThemeRoot />
      {children}
    </div>
  );
}
