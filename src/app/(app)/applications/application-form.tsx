"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useSyncExternalStore } from "react";
import { SuggestInput } from "@/components/suggest-input";
import {
  STATUS_LABELS,
  WORK_TYPE_LABELS,
  type Field,
  type FieldErrors,
  type FormValues,
} from "@/lib/applications";
import { localToday } from "@/lib/dates";
import { COMPANIES, LOCATIONS, POSITIONS } from "@/lib/suggestions";
import type { FormState } from "./actions";

const box =
  "mt-1 block min-h-12 w-full rounded-lg border-2 border-line bg-paper px-3 py-2.5 text-base text-ink focus-visible:border-brand-text aria-invalid:border-danger";

const PICK_OR_TYPE = "Pick one or type your own";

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
  const formRef = useRef<HTMLFormElement>(null);
  // Only the browser knows the date where you are, so the server leaves it empty.
  const today = useSyncExternalStore(noSubscription, localToday, () => "");

  // After a mistake, move to the first field that needs fixing.
  useEffect(() => {
    if (state.errors) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  const values: FormValues = state.values ?? saved ?? { date_applied: today };
  const shared = { values, errors: state.errors ?? {} };

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      onSubmit={(event) => {
        // A half-typed date would arrive as empty and be lost without a word.
        const halfTyped = [...event.currentTarget.querySelectorAll("input")].find(
          (input) => input.validity.badInput,
        );
        if (halfTyped) {
          event.preventDefault();
          halfTyped.reportValidity();
        }
      }}
      className="max-w-3xl space-y-10"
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

      <div className="space-y-4">
        <p role="alert" className="max-w-prose font-bold text-danger empty:hidden">
          {pending ? null : state.message}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            disabled={pending}
            className="min-h-12 rounded-full bg-action px-8 pt-1 font-bold text-white disabled:opacity-70"
          >
            {pending ? "Saving…" : submitLabel}
          </button>
          <Link href={cancelHref} className="inline-flex min-h-12 items-center pt-1 font-bold underline">
            Cancel
          </Link>
        </div>
      </div>
    </form>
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

type FieldProps = { name: Field; label: string; values: FormValues; errors: FieldErrors };

function TextField({
  name,
  label,
  values,
  errors,
  hint,
  required,
  type = "text",
  inputMode,
  ideas,
}: FieldProps & {
  hint?: string;
  ideas?: string[];
  required?: boolean;
  type?: "text" | "date";
  inputMode?: "url" | "email";
}) {
  const describedBy = [hint && `${name}-hint`, errors[name] && `${name}-error`]
    .filter(Boolean)
    .join(" ");
  const input = {
    id: name,
    name,
    type,
    inputMode,
    autoComplete: "off",
    autoCapitalize: inputMode ? "none" : undefined,
    "aria-required": required,
    defaultValue: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": describedBy || undefined,
    className: box,
  };
  return (
    <div>
      <label htmlFor={name} className="font-bold">
        {label}
      </label>
      {ideas ? <SuggestInput {...input} label={label} ideas={ideas} /> : <input {...input} />}
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-muted">
          {hint}
        </p>
      )}
      <FieldError name={name} errors={errors} />
    </div>
  );
}

function SelectField({
  name,
  label,
  values,
  errors,
  options,
  fallback = "",
  emptyLabel,
}: FieldProps & { options: Record<string, string>; fallback?: string; emptyLabel?: string }) {
  return (
    <div>
      <label htmlFor={name} className="font-bold">
        {label}
      </label>
      <select
        id={name}
        name={name}
        defaultValue={values[name] || fallback}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        className={box}
      >
        {emptyLabel && <option value="">{emptyLabel}</option>}
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      <FieldError name={name} errors={errors} />
    </div>
  );
}

function FieldError({ name, errors }: { name: Field; errors: FieldErrors }) {
  if (!errors[name]) return null;
  return (
    <p id={`${name}-error`} className="mt-1 font-bold text-danger">
      {errors[name]}
    </p>
  );
}
