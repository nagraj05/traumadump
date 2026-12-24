"use client";

import { SignOutButton } from "./sign-out";

export default function DiaryError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex min-h-svh flex-col items-start justify-center gap-6 bg-desk px-[8vw] text-desk-text">
      <h1 className="text-5xl leading-none font-bold tracking-[-0.04em] sm:text-7xl">
        The diary won’t open.
      </h1>
      <p className="max-w-[42ch] text-xl">
        It couldn’t reach the database. Your saved pages aren’t affected. Check your connection,
        then try again.
      </p>
      <div className="flex items-center gap-6">
        <button
          type="button"
          onClick={() => retry()}
          className="cursor-pointer bg-desk-text px-6 py-3 text-lg font-bold text-desk transition-opacity hover:opacity-85"
        >
          Try again
        </button>
        <SignOutButton />
      </div>
    </main>
  );
}
