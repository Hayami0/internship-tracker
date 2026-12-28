"use client";

import { useActionState } from "react";
import { EntryForm } from "@/components/entry-form";
import { TextAreaField, TextField } from "@/components/fields";
import { NOTE_LABELS, type NoteValues } from "@/lib/interview-notes";
import { useClock } from "@/lib/use-clock";
import { saveNote, type NoteState } from "./actions";

type Props = {
  applicationId: string;
  noteId: string | null;
  saved?: NoteValues;
  interviewDate?: string | null;
  serverToday: string;
  submitLabel: string;
};

// Used for both adding and editing.
export function NoteForm({
  applicationId,
  noteId,
  saved,
  interviewDate,
  serverToday,
  submitLabel,
}: Props) {
  const [state, action, pending] = useActionState<NoteState, FormData>(
    saveNote.bind(null, applicationId, noteId),
    { attempt: 0 },
  );
  const { today } = useClock(serverToday);
  // Starts with the interview date you saved, unless that is still to come.
  const held_on = interviewDate && interviewDate <= today ? interviewDate : today;
  const shared = { values: state.values ?? saved ?? { held_on }, errors: state.errors ?? {} };

  return (
    <EntryForm
      state={state}
      action={action}
      pending={pending}
      submitLabel={submitLabel}
      cancelHref={`/applications/${applicationId}`}
    >
      <div className="space-y-5">
        <div className="sm:max-w-64">
          <TextField {...shared} name="held_on" label="Interview date" type="date" required />
        </div>
        <TextAreaField {...shared} name="questions" label={NOTE_LABELS.questions} rows={5} />
        <TextAreaField {...shared} name="answers" label={NOTE_LABELS.answers} rows={5} />
        <TextAreaField {...shared} name="improve" label={NOTE_LABELS.improve} rows={3} />
      </div>
    </EntryForm>
  );
}
