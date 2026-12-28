"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isId } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { isRealDate } from "@/lib/dates";
import { parseJob, readJob, type JobErrors, type JobValues } from "@/lib/saved-jobs";

export type JobState = {
  attempt: number;
  values?: JobValues;
  errors?: JobErrors;
  message?: string;
};

const LIST = "/applications/to-apply";
const GONE = "This internship is no longer in the list. You may have applied or deleted it in another tab.";

// Adds a new one when "id" is null, and changes an existing one otherwise.
export async function saveJob(
  id: string | null,
  previous: JobState,
  form: FormData,
): Promise<JobState> {
  const { supabase } = await requireUser();
  const attempt = previous.attempt + 1;
  const values = readJob(form);
  if (id !== null && !isId(id)) return { attempt, values, message: GONE };
  const input = parseJob(values);
  if ("errors" in input) {
    const message = "Nothing was saved yet. Check the marked fields.";
    return { attempt, values, errors: input.errors, message };
  }

  const table = supabase.from("saved_jobs");
  const { data, error } = await (
    id === null ? table.insert(input.data) : table.update(input.data).eq("id", id)
  ).select("id");
  if (error) {
    console.error("saveJob", error.code, error.message);
    return { attempt, values, message: "Could not save. What you typed is still here, so try again." };
  }
  if (data.length === 0) return { attempt, values, message: GONE };

  revalidatePath("/", "layout");
  redirect(LIST);
}

export async function deleteJob(id: string): Promise<{ message?: string }> {
  const { supabase } = await requireUser();
  if (!isId(id)) return { message: GONE };
  const { error } = await supabase.from("saved_jobs").delete().eq("id", id);
  if (error) {
    console.error("deleteJob", error.code, error.message);
    return { message: "Could not delete. Nothing was changed. Try again." };
  }
  revalidatePath("/", "layout");
  redirect(LIST);
}

// "today" is the date on the person's device.
export async function applyToJob(id: string, today: string): Promise<{ message?: string }> {
  const { supabase } = await requireUser();
  if (!isId(id)) return { message: GONE };
  // The server may be a day behind the person, so allow one extra day.
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (!isRealDate(today) || today > tomorrow) {
    return { message: "Check the date on your device, then try again." };
  }

  // One step in the database: it leaves this list and becomes an application.
  const { data, error } = await supabase.rpc("apply_to_saved_job", { job: id, applied: today });
  if (error) {
    console.error("applyToJob", error.code, error.message);
    return { message: "Could not save. Nothing was changed. Try again." };
  }
  revalidatePath("/", "layout");
  if (!data) return { message: GONE };
  redirect(`/applications/${data}`);
}
