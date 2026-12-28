"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  state: { errors?: object; message?: string };
  action: (form: FormData) => void;
  pending: boolean;
  submitLabel: string;
  cancelHref: string;
  children: ReactNode;
};

// The part around the fields that every form for adding and editing shares.
export function EntryForm({ state, action, pending, submitLabel, cancelHref, children }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  // After a mistake, move to the first field that needs fixing.
  useEffect(() => {
    if (state.errors) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      onSubmit={(event) => {
        // A half-typed date would arrive as empty and be lost without a word.
        const halfTyped = [...event.currentTarget.querySelectorAll("input")].find(
          (input) => input.validity.badInput,
        );
        if (halfTyped) {
          event.preventDefault();
          halfTyped.reportValidity();
        }
      }}
      className="max-w-3xl space-y-10"
    >
      {children}
      <div className="space-y-4">
        <p role="alert" className="max-w-prose font-bold text-danger empty:hidden">
          {pending ? null : state.message}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            disabled={pending}
            className="min-h-12 rounded-full bg-action px-8 pt-1 font-bold text-white disabled:opacity-70"
          >
            {pending ? "Saving…" : submitLabel}
          </button>
          <Link href={cancelHref} className="inline-flex min-h-12 items-center pt-1 font-bold underline">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}
