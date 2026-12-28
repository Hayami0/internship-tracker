import { requireUser } from "@/lib/auth";
import { applicationsToCsv, type ExportRow } from "@/lib/csv";

// Supabase returns at most 1,000 rows at once, so read page by page.
const PAGE = 500;

// Downloads every application as a CSV file, which opens in Excel or Google Sheets.
export async function GET() {
  const { supabase } = await requireUser();
  const rows: ExportRow[] = [];

  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("applications")
      .select("*, status_history(status, changed_at), follow_ups(sent_on)")
      .order("date_applied", { ascending: false })
      .order("id")
      .range(from, from + PAGE - 1);
    // Better no backup than one that looks complete and is not.
    if (error) {
      console.error("Export failed", error);
      return new Response("The backup could not be made. Go back and try again.", { status: 503 });
    }
    rows.push(...data);
    if (data.length < PAGE) break;
  }

  const today = new Date().toISOString().slice(0, 10);
  return new Response(applicationsToCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="internship-applications-${today}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
