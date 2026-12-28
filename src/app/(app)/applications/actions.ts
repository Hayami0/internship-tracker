"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  isId,
  isStatus,
  parseApplication,
  readForm,
  type FieldErrors,
  type FormValues,
} from "@/lib/applications";
import { requireUser } from "@/lib/auth";

// What the form needs to show itself again after a mistake. "attempt" goes up
// each time, so the form can tell a new answer from an old one.
export type FormState = {
  attempt: number;
  values?: FormValues;
  errors?: FieldErrors;
  message?: string;
};

const CHECK_FIELDS = "Nothing was saved yet. Check the marked fields.";
const NOT_SAVED =
  "Could not save. What you typed is still here, so try again. If it keeps happening, check that the database is not paused in the Supabase dashboard.";
const GONE = "This application no longer exists. It may have been deleted in another tab.";

export async function createApplication(previous: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireUser();
  const attempt = previous.attempt + 1;
  const values = readForm(form);
  const input = parseApplication(values);
  if ("errors" in input) return { attempt, values, errors: input.errors, message: CHECK_FIELDS };

  // The owner is not sent. The database fills it in from the login.
  const { data, error } = await supabase
    .from("applications")
    .insert(input.data)
    .select("id")
    .single();
  if (error) {
    console.error("createApplication", error.code, error.message);
    return { attempt, values, message: NOT_SAVED };
  }

  revalidatePath("/", "layout");
  redirect(`/applications/${data.id}`);
}

export async function updateApplication(
  id: string,
  previous: FormState,
  form: FormData,
): Promise<FormState> {
  const { supabase } = await requireUser();
  const attempt = previous.attempt + 1;
  const values = readForm(form);
  if (!isId(id)) return { attempt, values, message: GONE };
  const input = parseApplication(values);
  if ("errors" in input) return { attempt, values, errors: input.errors, message: CHECK_FIELDS };

  const { data, error } = await supabase
    .from("applications")
    .update(input.data)
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("updateApplication", error.code, error.message);
    return { attempt, values, message: NOT_SAVED };
  }
  // No error but no row either: there was nothing to change.
  if (data.length === 0) return { attempt, values, message: GONE };

  revalidatePath("/", "layout");
  redirect(`/applications/${id}`);
}

export async function changeStatus(id: string, form: FormData): Promise<{ message?: string }> {
  const { supabase } = await requireUser();
  const status = form.get("status");
  if (!isId(id) || !isStatus(status)) return { message: "Choose a status from the list." };

  // The database adds the new status to the history by itself.
  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("changeStatus", error.code, error.message);
    return { message: "Could not change the status. Try again." };
  }
  if (data.length === 0) return { message: GONE };

  revalidatePath("/", "layout");
  return {};
}

export async function deleteApplication(id: string): Promise<{ message?: string }> {
  const { supabase } = await requireUser();
  if (!isId(id)) return { message: GONE };

  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) {
    console.error("deleteApplication", error.code, error.message);
    return { message: "Could not delete. Nothing was changed. Try again." };
  }

  revalidatePath("/", "layout");
  redirect("/applications");
}
