"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isId } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { parseNote, readNote, type NoteErrors, type NoteValues } from "@/lib/interview-notes";

export type NoteState = {
  attempt: number;
  values?: NoteValues;
  errors?: NoteErrors;
  message?: string;
};

const GONE =
  "This application or note no longer exists. It may have been deleted in another tab. Copy your text before you leave this page.";

// Adds a new note when "noteId" is null, and changes an existing one otherwise.
export async function saveNote(
  applicationId: string,
  noteId: string | null,
  previous: NoteState,
  form: FormData,
): Promise<NoteState> {
  const { supabase } = await requireUser();
  const attempt = previous.attempt + 1;
  const values = readNote(form);
  if (!isId(applicationId) || (noteId !== null && !isId(noteId))) {
    return { attempt, values, message: GONE };
  }
  const input = parseNote(values);
  if ("errors" in input) {
    const message = "Nothing was saved yet. Check the marked fields.";
    return { attempt, values, errors: input.errors, message };
  }

  const table = supabase.from("interview_notes");
  const { data, error } = await (
    noteId === null
      ? table.insert({ ...input.data, application_id: applicationId })
      : table.update(input.data).eq("id", noteId).eq("application_id", applicationId)
  ).select("id");
  if (error) {
    console.error("saveNote", error.code, error.message);
    // 42501: the database refused, because the application is not there for you.
    const message =
      error.code === "42501" ? GONE : "Could not save. What you typed is still here, so try again.";
    return { attempt, values, message };
  }
  if (data.length === 0) return { attempt, values, message: GONE };

  revalidatePath("/", "layout");
  redirect(`/applications/${applicationId}`);
}

export async function deleteNote(
  applicationId: string,
  noteId: string,
): Promise<{ message?: string }> {
  const { supabase } = await requireUser();
  if (!isId(applicationId) || !isId(noteId)) return { message: "This note no longer exists." };
  const { error } = await supabase
    .from("interview_notes")
    .delete()
    .eq("id", noteId)
    .eq("application_id", applicationId);
  if (error) {
    console.error("deleteNote", error.code, error.message);
    return { message: "Could not delete. Nothing was changed. Try again." };
  }
  revalidatePath("/", "layout");
  redirect(`/applications/${applicationId}`);
}
