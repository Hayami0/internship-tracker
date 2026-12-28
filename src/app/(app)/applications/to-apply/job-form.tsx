"use client";

import { useActionState } from "react";
import { EntryForm } from "@/components/entry-form";
import { PICK_OR_TYPE, TextField } from "@/components/fields";
import type { JobValues } from "@/lib/saved-jobs";
import { COMPANIES, POSITIONS } from "@/lib/suggestions";
import { saveJob, type JobState } from "./actions";

type Props = { id: string | null; saved?: JobValues; submitLabel: string };

// Used for both adding and editing.
export function JobForm({ id, saved, submitLabel }: Props) {
  const [state, action, pending] = useActionState<JobState, FormData>(saveJob.bind(null, id), {
    attempt: 0,
  });
  const shared = { values: state.values ?? saved ?? {}, errors: state.errors ?? {} };

  return (
    <EntryForm
      state={state}
      action={action}
      pending={pending}
      submitLabel={submitLabel}
      cancelHref="/applications/to-apply"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <TextField {...shared} name="company" label="Company" hint={PICK_OR_TYPE} ideas={COMPANIES} required />
        <TextField {...shared} name="position" label="Position" hint={PICK_OR_TYPE} ideas={POSITIONS} required />
        <TextField {...shared} name="closes_on" label="Closing date" type="date" hint="Leave it empty if you do not know" />
        <TextField {...shared} name="job_link" label="Job link" inputMode="url" />
      </div>
    </EntryForm>
  );
}
