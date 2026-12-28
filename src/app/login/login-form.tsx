"use client";

import { useActionState } from "react";
import { AuthField, AuthForm } from "@/components/auth-form";
import { logIn, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(logIn, {});

  return (
    <AuthForm action={action} error={state.error} button={pending ? "Logging in…" : "Log in"} pending={pending}>
      <AuthField
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        defaultValue={state.email}
      />
      <AuthField name="password" label="Password" type="password" autoComplete="current-password" />
    </AuthForm>
  );
}
