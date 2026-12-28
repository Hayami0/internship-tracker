import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { DashboardView } from "./dashboard-view";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { supabase } = await requireUser();
  const [{ data, error: applicationsError }, settings, saved] = await Promise.all([
    supabase
      .from("applications")
      .select(
        "id, company, position, date_applied, status, interview_date, follow_up_date, status_history (status, changed_at), follow_ups (sent_on)",
      )
      .order("created_at", { ascending: false })
      .order("changed_at", { referencedTable: "status_history" }),
    supabase.from("settings").select("weekly_goal, placement_deadline").maybeSingle(),
    supabase.from("saved_jobs").select("id, company, position, closes_on, created_at"),
  ]);
  const error = applicationsError ?? settings.error ?? saved.error;
  if (error) throw new Error("Could not load the dashboard", { cause: error });

  return (
    <DashboardView
      rows={data ?? []}
      savedJobs={saved.data ?? []}
      goal={settings.data?.weekly_goal ?? null}
      deadline={settings.data?.placement_deadline ?? null}
      serverToday={new Date().toISOString().slice(0, 10)}
    />
  );
}
