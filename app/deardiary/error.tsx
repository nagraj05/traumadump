"use client";

export default function DiaryError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex min-h-svh flex-col items-start justify-center gap-6 bg-ink px-[8vw] text-ink-pale">
      <h1 className="text-5xl leading-none font-bold tracking-[-0.04em] sm:text-7xl">
        The diary won’t open.
      </h1>
      <p className="max-w-[42ch] text-xl">
        It couldn’t reach the database. Your saved pages aren’t affected. Check your connection,
        then try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="cursor-pointer bg-ink-pale px-6 py-3 text-lg font-bold text-ink transition-colors hover:bg-white"
      >
        Try again
      </button>
    </main>
  );
}
