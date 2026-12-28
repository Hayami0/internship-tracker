import { requireUser } from "@/lib/auth";
import { csvDownload, savedJobsToCsv } from "@/lib/csv";

const MOST = 1000; // Supabase returns at most this many rows at once.

// Downloads the "To apply" list as a CSV file.
export async function GET() {
  const { supabase } = await requireUser();
  const { data, error, count } = await supabase
    .from("saved_jobs")
    .select("*", { count: "exact" })
    .order("closes_on", { nullsFirst: false })
    .limit(MOST);
  // Better no backup than one that looks complete and is not.
  if (error || count !== data.length) {
    console.error("Export of the to-apply list failed", error ?? `${count} rows`);
    return new Response("The backup could not be made. Go back and try again.", { status: 503 });
  }
  return csvDownload(savedJobsToCsv(data), "internships-to-apply");
}
