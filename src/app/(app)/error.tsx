"use client";

import { useEffect } from "react";

// Shown when a private page cannot load, for example if the database is paused.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-14">
      <h1 className="text-4xl font-extrabold">Could not load this page</h1>
      <p role="alert" className="mt-4 max-w-prose text-lg">
        Your applications are not lost. Check your internet connection, then try again. If it keeps
        happening, check that the database is not paused in the Supabase dashboard.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 min-h-12 rounded-full bg-action px-8 pt-1 font-bold text-white"
      >
        Try again
      </button>
    </main>
  );
}
