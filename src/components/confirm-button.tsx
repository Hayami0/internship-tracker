"use client";

import { useActionState, useId, useRef, type ReactNode } from "react";

type Props = {
  button: string;
  buttonLabel?: string; // for screen readers, when there are several
  title: string;
  confirm: string;
  action: () => Promise<{ message?: string }>;
  children: ReactNode;
};

// A Delete button that asks first.
export function ConfirmButton({ button, buttonLabel, title, confirm, action, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [state, run, pending] = useActionState(action, {} as { message?: string });

  return (
    <>
      <button
        type="button"
        aria-label={buttonLabel}
        onClick={() => dialog.current?.showModal()}
        className="min-h-12 rounded-full border-2 border-danger px-6 pt-1 font-bold text-danger"
      >
        {button}
      </button>
      {/* The browser's own dialog keeps the keyboard inside and closes on Escape. */}
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        className="m-auto w-[min(28rem,calc(100%-2.5rem))] rounded-2xl bg-paper p-6 text-ink backdrop:bg-black/60"
      >
        <h2 id={`${id}-title`} className="text-2xl leading-tight font-extrabold wrap-anywhere">
          {title}
        </h2>
        <p id={`${id}-text`} className="mt-3 wrap-anywhere">
          {children}
        </p>
        <p role="alert" className="mt-3 font-bold text-danger empty:hidden">
          {state.message}
        </p>
        <form action={run} className="mt-6 flex flex-wrap gap-3">
          {/* First in the dialog, so pressing Enter by accident keeps everything. */}
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="min-h-12 rounded-full border-2 border-line px-6 pt-1 font-bold"
          >
            Keep it
          </button>
          <button
            type="submit"
            disabled={pending}
            className="min-h-12 rounded-full bg-danger px-6 pt-1 font-bold text-paper disabled:opacity-70"
          >
            {pending ? "Deleting…" : confirm}
          </button>
        </form>
      </dialog>
    </>
  );
}
