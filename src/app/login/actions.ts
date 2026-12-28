"use server";

import { redirect } from "next/navigation";
import { loginErrorMessage, parseLogin } from "@/lib/login";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string; email?: string };

// Runs on the server when the form is sent.
export async function logIn(_previous: LoginState, form: FormData): Promise<LoginState> {
  const input = parseLogin(form);
  // Give the email back so it does not have to be typed again.
  const email = String(form.get("email") ?? "");
  if ("error" in input) return { error: input.error, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  if (error) return { error: loginErrorMessage(error), email };

  redirect("/");
}

export async function logOut() {
  const supabase = await createClient();
  // "local" logs out this device only.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
