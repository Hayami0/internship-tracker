"use client";

import { useActionState } from "react";
import { logIn, type LoginState } from "./actions";

const field =
  "mt-1 block w-full rounded-lg border-2 border-line bg-paper px-3 py-2.5 text-base text-ink focus-visible:border-brand-text";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(logIn, {});

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="email" className="font-bold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="password" className="font-bold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </div>
      <p role="alert" className="font-bold text-danger empty:hidden">
        {state.error}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 w-full rounded-full bg-action px-6 pt-1 font-bold text-white disabled:opacity-70"
      >
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
