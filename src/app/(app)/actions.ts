"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { isRealDate } from "@/lib/dates";
import { MAX_GOAL, parseGoal } from "@/lib/goal";

export async function saveGoal(form: FormData): Promise<{ message?: string }> {
  const { supabase, userId } = await requireUser();
  const goal = parseGoal(form.get("goal"));
  if (goal === null) return { message: `Enter a whole number from 1 to ${MAX_GOAL}.` };

  // "upsert" adds your row the first time and changes it afterwards.
  const { error } = await supabase
    .from("settings")
    .upsert({ user_id: userId, weekly_goal: goal });
  if (error) {
    console.error("saveGoal", error.code, error.message);
    return { message: "Could not save your goal. Try again." };
  }
  revalidatePath("/");
  return {};
}

// The day your university needs your placement. The goal in the same row stays.
export async function saveDeadline(form: FormData): Promise<{ message?: string }> {
  const { supabase, userId } = await requireUser();
  const date = String(form.get("deadline") ?? "");
  const remove = form.get("remove") === "yes";
  if (!remove && !isRealDate(date)) return { message: "Enter a real date." };

  const { error } = await supabase
    .from("settings")
    .upsert({ user_id: userId, placement_deadline: remove ? null : date });
  if (error) {
    console.error("saveDeadline", error.code, error.message);
    return { message: "Could not save the date. Try again." };
  }
  revalidatePath("/");
  return {};
}
