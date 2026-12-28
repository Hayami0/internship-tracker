"use server";

import { redirect } from "next/navigation";
import { parseRegister, registerErrorMessage, type RegisterValues } from "@/lib/register";
import { createClient } from "@/lib/supabase/server";

export type RegisterState = { error?: string; values?: RegisterValues };

export async function register(_previous: RegisterState, form: FormData): Promise<RegisterState> {
  const input = parseRegister(form);
  // Give these back so they do not have to be typed again. Never the password.
  const values = { code: String(form.get("code") ?? ""), email: String(form.get("email") ?? "") };
  if ("error" in input) return { error: input.error, values };

  const { code, email, password } = input.data;
  const supabase = await createClient();
  // The database checks the code before it makes the account.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { invite_code: code } },
  });
  if (error) {
    console.error("register", error.code, error.status);
    return { error: registerErrorMessage(error), values };
  }
  // No login came back: Supabase still wants the email confirmed.
  if (!data.session) {
    return {
      error: "Your email must be confirmed before you can log in. Tell the person who invited you.",
      values,
    };
  }

  redirect("/");
}
