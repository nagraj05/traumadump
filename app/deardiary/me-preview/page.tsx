"use client";
import { Suspense, useState } from "react";
import { Backdrop } from "../scenes";
import { OwnerPage } from "../me/owner-page";
const written = ["2025-05-05","2025-05-06","2026-03-09","2026-12-18","2026-12-20","2026-12-21","2026-12-22","2026-12-23"];
function Inner() {
  const [o, setO] = useState({ name: "", email: "someone@example.com", joined: new Date(2026, 9, 3), doodle: 9 });
  return <OwnerPage owner={o} written={written} onSecurity={() => { document.title = "security"; }} onSignOut={() => { document.title = "signed out"; }}
    onChange={async (c) => { await new Promise((r) => setTimeout(r, 300)); if ((window as unknown as { fail?: boolean }).fail) throw new Error("x"); setO((p) => ({ ...p, name: c.penName ?? p.name, doodle: c.doodle ?? p.doodle })); }} />;
}
export default function P() {
  return <main className="isolate min-h-svh bg-desk text-desk-text"><Backdrop /><Suspense><Inner /></Suspense></main>;
}
