import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { DashboardView } from "./dashboard-view";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("applications")
    .select(
      "id, company, position, date_applied, status, interview_date, follow_up_date, status_history (status, changed_at)",
    )
    .order("created_at", { ascending: false })
    .order("changed_at", { referencedTable: "status_history" });
  if (error) throw new Error("Could not load the dashboard", { cause: error });

  return <DashboardView rows={data} serverToday={new Date().toISOString().slice(0, 10)} />;
}
