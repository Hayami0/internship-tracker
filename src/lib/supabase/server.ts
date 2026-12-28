import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "../database.types";
import { supabaseEnv } from "../env";
import { loginCookie } from "./cookies";

// Connects a page or action to Supabase as the person who is logged in.
// Make a new one for every request, so two visitors never share a login.
export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();

  return createServerClient<Database>(url, key, {
    cookieOptions: loginCookie,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pages are not allowed to set cookies, only actions are.
          // That is fine: src/proxy.ts already refreshed them.
        }
      },
    },
  });
}
