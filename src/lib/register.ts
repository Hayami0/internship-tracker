// Checks what was typed in the register form, and turns technical errors from
// Supabase into messages that say what to do next.

export type RegisterValues = { code: string; email: string };
export type RegisterInput = RegisterValues & { password: string };

export const MIN_PASSWORD = 10;

export function parseRegister(form: FormData): { data: RegisterInput } | { error: string } {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  const code = text("code").trim();
  const email = text("email").trim();
  const password = text("password");

  if (!code) return { error: "Enter your invite code." };
  if (code.length > 50) return { error: BAD_CODE };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: "Enter an email address, such as name@company.com." };
  }
  if (password.length < MIN_PASSWORD) {
    return { error: `Use at least ${MIN_PASSWORD} characters for the password.` };
  }
  // Supabase cannot use more than 72 bytes. Some letters take more than one.
  if (new TextEncoder().encode(password).length > 72) return { error: "Use a shorter password." };
  if (password !== text("again")) return { error: "The two passwords are not the same." };
  return { data: { code, email, password } };
}

const BAD_CODE = "This invite code does not work. It may be mistyped, used or too old. Ask for a new one.";

export function registerErrorMessage(error: {
  code?: string;
  status?: number;
  message?: string;
}): string {
  // Written by check_invite() in the database.
  if (error.message?.includes("invite_not_valid")) return BAD_CODE;
  if (error.code === "user_already_exists" || error.code === "email_exists") {
    return "This email already has an account. Log in instead.";
  }
  if (error.code === "weak_password") return "This password is too easy to guess. Choose another one.";
  if (error.code === "email_address_invalid") return "This email address cannot be used.";
  if (error.code === "signup_disabled") return "Registering is turned off at the moment.";
  if (error.status === 429) return "Too many attempts. Wait a few minutes, then try again.";
  return "Your account could not be made. Try again in a few minutes.";
}
