import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

// Second lock: every private page calls this, even though src/proxy.ts has
// already checked. Returns a connection that acts as the logged-in owner.
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  return { supabase, userId: data.claims.sub };
}
