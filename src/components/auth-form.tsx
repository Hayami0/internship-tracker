"use client";

import { useState, type ComponentProps, type ReactNode } from "react";

type FormProps = {
  action: (form: FormData) => void;
  error?: string;
  button: string;
  pending: boolean;
  children: ReactNode;
};

// The shape shared by the login and register forms.
export function AuthForm({ action, error, button, pending, children }: FormProps) {
  return (
    <form action={action} className="space-y-5">
      {children}
      <p role="alert" className="font-bold text-danger empty:hidden">
        {error}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 w-full rounded-full bg-action px-6 pt-1 font-bold text-white disabled:opacity-70"
      >
        {button}
      </button>
    </form>
  );
}

type FieldProps = ComponentProps<"input"> & { name: string; label: string; hint?: string };

const box =
  "mt-1 block w-full rounded-lg border-2 border-line bg-paper px-3 py-2.5 text-base text-ink focus-visible:border-brand-text";

export function AuthField({ name, label, hint, type, ...input }: FieldProps) {
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={name} className="font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          {...input}
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          required
          autoCapitalize={isPassword ? "none" : input.autoCapitalize}
          spellCheck={isPassword ? false : input.spellCheck}
          aria-describedby={hint && `${name}-hint`}
          className={isPassword ? `${box} pr-13` : box}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            aria-controls={name}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg"
          >
            <Eye open={visible} />
          </button>
        )}
      </div>
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

// An open eye means the password can be seen now. A line through it means hidden.
function Eye({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="w-6 fill-none stroke-current stroke-2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12c2.5-4.5 6-7 10-7s7.5 2.5 10 7c-2.5 4.5-6 7-10 7s-7.5-2.5-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M4 3.5 20 20.5" />}
    </svg>
  );
}
