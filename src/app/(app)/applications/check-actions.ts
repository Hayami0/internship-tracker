"use server";

import { revalidatePath } from "next/cache";
import { isId } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { isCheck, type Check } from "@/lib/checks";

export type CheckTarget = "applications" | "saved_jobs";

const NOT_SAVED = "Could not save your last ticks. Try again.";
const GONE = "This internship is no longer here. You may have moved or deleted it in another tab.";

// Saves the whole list of ticked boxes.
export async function saveChecks(
  target: CheckTarget,
  id: string,
  checks: Check[],
): Promise<{ message?: string }> {
  const { supabase } = await requireUser();
  const known = target === "applications" || target === "saved_jobs";
  if (!known || !Array.isArray(checks) || !checks.every(isCheck)) return { message: NOT_SAVED };
  if (!isId(id)) return { message: GONE };

  const { data, error } = await supabase.from(target).update({ checks }).eq("id", id).select("id");
  if (error) {
    console.error("saveChecks", error.code, error.message);
    return { message: NOT_SAVED };
  }
  if (data.length === 0) return { message: GONE };
  revalidatePath("/", "layout");
  return {};
}
