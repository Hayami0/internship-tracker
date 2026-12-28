"use client";

import { useActionState, useRef } from "react";
import { changeStatus } from "@/app/(app)/applications/actions";
import { STATUS_LABELS } from "@/lib/applications";
import type { ApplicationStatus } from "@/lib/database.types";
import { StatusBadge } from "./status-badge";

type Props = { id: string; company: string; status: ApplicationStatus };

// Shows the status as a button. Tap it, then tap the new status. Two taps on
// purpose: every change is saved in the history and cannot be taken back.
export function StatusChanger({ id, company, status }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  const [state, action, pending] = useActionState(
    async (_previous: { message?: string }, form: FormData) => {
      const result = await changeStatus(id, form);
      if (!result.message) dialog.current?.close();
      return result;
    },
    {},
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          dialog.current?.showModal();
          keep.current?.focus();
        }}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line px-3"
      >
        <StatusBadge status={status} />
        <span className="sr-only">, change the status of {company}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-3.5 flex-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 6l4.5 4.5L12.5 6" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`status-title-${id}`}
        className="m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-2xl bg-paper p-6 text-base text-ink backdrop:bg-black/60"
      >
        <h2
          id={`status-title-${id}`}
          className="text-2xl leading-tight font-extrabold wrap-anywhere"
        >
          New status for {company}
        </h2>
        <form action={action} className="mt-5 space-y-3">
          {(Object.keys(STATUS_LABELS) as ApplicationStatus[]).map((option) => (
            <button
              key={option}
              type="submit"
              name="status"
              value={option}
              disabled={pending || option === status}
              className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border-2 border-line px-4 hover:border-brand-text disabled:border-transparent"
            >
              <StatusBadge status={option} />
              {option === status && <span className="text-muted">Now</span>}
            </button>
          ))}
          <p role="alert" className="font-bold text-danger empty:hidden">
            {pending ? null : state.message}
          </p>
          <button
            ref={keep}
            type="button"
            onClick={() => dialog.current?.close()}
            className="min-h-12 w-full pt-1 font-bold underline"
          >
            {pending ? "Saving…" : "Keep it as it is"}
          </button>
        </form>
      </dialog>
    </>
  );
}
