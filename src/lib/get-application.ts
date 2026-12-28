import "server-only";
import { notFound } from "next/navigation";
import { requireUser } from "./auth";
import { isId } from "./applications";

// Loads one application with its status history, follow-ups and interview notes,
// oldest first, or shows the "not found" page. The database only returns rows you own,
// so someone else's ID looks the same as a missing one.
export async function getApplication(id: string) {
  const { supabase } = await requireUser();
  if (!isId(id)) notFound();
  const { data, error } = await supabase
    .from("applications")
    .select(
      "*, status_history (id, status, changed_at), follow_ups (id, sent_on), interview_notes (id, held_on, questions, answers, improve)",
    )
    .eq("id", id)
    .order("changed_at", { referencedTable: "status_history" })
    .order("sent_on", { referencedTable: "follow_ups" })
    .order("held_on", { referencedTable: "interview_notes" })
    .order("created_at", { referencedTable: "interview_notes" })
    .maybeSingle();
  if (error) throw new Error("Could not load the application", { cause: error });
  if (!data) notFound();
  return data;
}
