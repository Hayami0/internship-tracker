"use client";

import { useActionState, useSyncExternalStore } from "react";
import { EntryForm } from "@/components/entry-form";
import { box, FieldError, PICK_OR_TYPE, SelectField, TextField } from "@/components/fields";
import { STATUS_LABELS, WORK_TYPE_LABELS, type FormValues } from "@/lib/applications";
import { localToday } from "@/lib/dates";
import { COMPANIES, LOCATIONS, POSITIONS } from "@/lib/suggestions";
import type { FormState } from "./actions";

const noSubscription = () => () => {};

type Props = {
  save: (previous: FormState, form: FormData) => Promise<FormState>;
  saved?: FormValues;
  submitLabel: string;
  cancelHref: string;
};

// Used for both adding and editing.
export function ApplicationForm({ save, saved, submitLabel, cancelHref }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(save, { attempt: 0 });
  // Only the browser knows the date where you are, so the server leaves it empty.
  const today = useSyncExternalStore(noSubscription, localToday, () => "");

  const values: FormValues = state.values ?? saved ?? { date_applied: today };
  const shared = { values, errors: state.errors ?? {} };

  return (
    <EntryForm
      state={state}
      action={action}
      pending={pending}
      submitLabel={submitLabel}
      cancelHref={cancelHref}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <TextField
          {...shared}
          name="company"
          label="Company"
          hint={PICK_OR_TYPE}
          ideas={COMPANIES}
          required
        />
        <TextField
          {...shared}
          name="position"
          label="Position"
          hint={PICK_OR_TYPE}
          ideas={POSITIONS}
          required
        />
        <TextField {...shared} name="date_applied" label="Date applied" type="date" required />
        <SelectField
          {...shared}
          key={`status-${state.attempt}`}
          name="status"
          label="Status"
          options={STATUS_LABELS}
          fallback="no_response"
        />
      </div>

      <Section title="The job">
        <TextField
          {...shared}
          name="location"
          label="Location"
          hint={PICK_OR_TYPE}
          ideas={LOCATIONS}
        />
        <SelectField
          {...shared}
          key={`work-${state.attempt}`}
          name="work_type"
          label="Work type"
          options={WORK_TYPE_LABELS}
          emptyLabel="Not sure yet"
        />
        <TextField {...shared} name="allowance" label="Allowance" hint="For example RM1,200/month" />
        <TextField {...shared} name="source" label="Where you found it" />
        <div className="md:col-span-2">
          <TextField {...shared} name="job_link" label="Job link" inputMode="url" />
        </div>
      </Section>

      <Section title="What happens next">
        <TextField {...shared} name="interview_date" label="Interview date" type="date" />
        <TextField {...shared} name="follow_up_date" label="Follow-up date" type="date" />
        <TextField {...shared} name="contact_name" label="Contact name" />
        <TextField {...shared} name="contact_email" label="Contact email" inputMode="email" />
        <div className="md:col-span-2">
          <label htmlFor="notes" className="font-bold">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={6}
            defaultValue={values.notes}
            aria-invalid={state.errors?.notes ? true : undefined}
            aria-describedby={state.errors?.notes ? "notes-error" : undefined}
            className={box}
          />
          <FieldError name="notes" errors={shared.errors} />
        </div>
      </Section>
    </EntryForm>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="text-xl font-extrabold">{title}</legend>
      <p className="mb-4 text-muted">All optional</p>
      <div className="grid gap-5 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}
