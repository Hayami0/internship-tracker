import type { CookieOptions } from "@supabase/ssr";

// The login cookie. httpOnly hides it from scripts in the page: only the server
// needs it. secure sends it over https only.
export const loginCookie: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};
