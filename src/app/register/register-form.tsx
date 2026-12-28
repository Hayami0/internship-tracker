"use client";

import { useActionState } from "react";
import { AuthField, AuthForm } from "@/components/auth-form";
import { MIN_PASSWORD } from "@/lib/register";
import { register, type RegisterState } from "./actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState<RegisterState, FormData>(register, {});

  return (
    <AuthForm action={action} error={state.error} button={pending ? "Registering…" : "Register"} pending={pending}>
      <AuthField
        name="code"
        label="Invite code"
        hint="Looks like ABCD-EFGH-JKLM"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        defaultValue={state.values?.code}
      />
      <AuthField
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        defaultValue={state.values?.email}
      />
      <AuthField
        name="password"
        label="Password"
        hint={`At least ${MIN_PASSWORD} characters. Save it, because it cannot be reset by email.`}
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD}
      />
      <AuthField name="again" label="Password again" type="password" autoComplete="new-password" />
    </AuthForm>
  );
}
