"use client";

import { useActionState, useRef } from "react";
import { deleteApplication } from "../actions";

type Props = { id: string; company: string; position: string };

export function DeleteButton({ id, company, position }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(
    async () => deleteApplication(id),
    {} as { message?: string },
  );

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="min-h-12 rounded-full border-2 border-danger px-6 pt-1 font-bold text-danger"
      >
        Delete
      </button>
      {/* The browser's own dialog keeps the keyboard inside and closes on Escape. */}
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        aria-describedby="delete-text"
        className="m-auto w-[min(28rem,calc(100%-2.5rem))] rounded-2xl bg-paper p-6 text-ink backdrop:bg-black/60"
      >
        <h2 id="delete-title" className="text-2xl leading-tight font-extrabold wrap-anywhere">
          Delete {company}?
        </h2>
        <p id="delete-text" className="mt-3 wrap-anywhere">
          Your application for {position} will be deleted for good, with its notes and status
          history. You cannot undo this.
        </p>
        <p role="alert" className="mt-3 font-bold text-danger empty:hidden">
          {state.message}
        </p>
        <form action={action} className="mt-6 flex flex-wrap gap-3">
          {/* First in the dialog, so pressing Enter by accident keeps the application. */}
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
            {pending ? "Deleting…" : "Delete application"}
          </button>
        </form>
      </dialog>
    </>
  );
}
