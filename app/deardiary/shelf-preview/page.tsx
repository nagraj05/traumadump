import { Suspense } from "react";
import { BadgeLink } from "../badge";
import { Backdrop } from "../scenes";
import { Shelf } from "../shelf";
export default function P() {
  return <main className="isolate min-h-svh bg-desk text-desk-text"><Backdrop /><Suspense><Shelf written={["2025-05-05","2025-05-06","2026-03-09","2026-12-01","2026-12-03","2026-12-11","2026-12-20","2026-12-24"]}><BadgeLink doodle={9} /></Shelf></Suspense></main>;
}
