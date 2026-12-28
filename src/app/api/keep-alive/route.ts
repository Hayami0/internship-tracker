import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { supabaseEnv } from "@/lib/env";
import { hasSecret } from "@/lib/secret";

// Vercel calls this once a day (see vercel.json). A few small questions lower
// the chance that Supabase pauses the database. This is not a guarantee.
export async function GET(request: Request) {
  if (!hasSecret(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { url, key } = supabaseEnv();
  const supabase = createClient<Database>(url, key, { auth: { persistSession: false } });
  for (let i = 0; i < 3; i++) {
    const { error } = await supabase.rpc("keep_alive");
    if (error) {
      console.error("Daily job could not reach the database", error);
      return Response.json({ ok: false }, { status: 503 });
    }
  }
  return Response.json({ ok: true });
}
