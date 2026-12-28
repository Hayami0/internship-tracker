// Checks what was typed in the login form, and turns technical errors from
// Supabase into messages that say what to do next.

export type LoginInput = { email: string; password: string };

export function parseLogin(form: FormData): { data: LoginInput } | { error: string } {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || !email.trim()) return { error: "Enter your email." };
  if (typeof password !== "string" || !password) return { error: "Enter your password." };
  // Passwords are not trimmed: a space can be a real part of a password.
  return { data: { email: email.trim(), password } };
}

export function loginErrorMessage(error: { code?: string; status?: number }): string {
  if (error.code === "invalid_credentials") return "That email and password do not match.";
  if (error.code === "email_not_confirmed") {
    return "This account's email is not confirmed yet. Confirm it in the Supabase dashboard.";
  }
  if (error.status === 429) return "Too many attempts. Wait a few minutes, then try again.";
  return "Could not reach the database. It may be paused: open the Supabase dashboard to check, then try again.";
}
