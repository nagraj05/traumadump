"use client";

import { useClerk } from "@clerk/nextjs";
import { useState } from "react";

/** The sign-out button, everywhere but the writing page. A door on phones, words elsewhere. */
export function SignOutButton() {
  const { signOut } = useClerk();
  const [leaving, setLeaving] = useState(false);

  const go = async () => {
    setLeaving(true);
    try {
      await signOut({ redirectUrl: "/" });
    } finally {
      setLeaving(false);
    }
  };

  return (
    <button
      type="button"
      disabled={leaving}
      aria-label="Sign out"
      title="Sign out"
      onClick={() => void go()}
      className="grid h-11 min-w-9 shrink-0 cursor-pointer place-items-center rounded-full font-bold decoration-2 underline-offset-[6px] outline-offset-0 hover:underline disabled:cursor-default disabled:opacity-60 sm:min-w-20 sm:text-lg"
    >
      <svg aria-hidden viewBox="0 0 48 48" fill="none" className="size-7 sm:hidden">
        <path
          d="M27 8C20 6 13 6 8 8C7 18 7 30 8 40C13 42 20 42 27 40 M20 24C28 23 35 24 42 24 M34 15C37 18 40 21 42 24C40 27 37 30 34 33"
          stroke="currentColor"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span aria-hidden className="hidden sm:inline">
        {leaving ? "Signing out…" : "Sign out"}
      </span>
    </button>
  );
}
