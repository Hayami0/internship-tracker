import type { ApplicationStatus, Database, WorkType } from "./database.types";
import { isRealDate } from "./dates";

export type Application = Database["public"]["Tables"]["applications"]["Row"];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  no_response: "No Response",
  got_response: "Got Response",
  declined: "Declined",
  accepted: "Accepted",
};

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  on_site: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

export function isStatus(value: unknown): value is ApplicationStatus {
  return typeof value === "string" && Object.hasOwn(STATUS_LABELS, value);
}

// Every field a person can fill in. Anything else sent with the form, such as
// user_id, is ignored.
const FIELDS = [
  "company",
  "position",
  "date_applied",
  "status",
  "location",
  "work_type",
  "allowance",
  "source",
  "job_link",
  "contact_name",
  "contact_email",
  "interview_date",
  "follow_up_date",
  "notes",
] as const;

export type Field = (typeof FIELDS)[number];
export type FormValues = Partial<Record<Field, string>>;
export type FieldErrors = Partial<Record<Field, string>>;
export type ApplicationInput = Pick<Application, Field>;

// Same limits as the database, so the message appears next to the field.
const MAX_LENGTH: Partial<Record<Field, number>> = {
  company: 120,
  position: 120,
  location: 200,
  allowance: 100,
  source: 200,
  job_link: 2000,
  contact_name: 120,
  contact_email: 254,
  notes: 10000,
};

// Checks the shape of an ID from the address bar before asking the database.
export function isId(value: string): boolean {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

export const readForm = (form: FormData): FormValues => readFields(form, FIELDS);

// Takes only the named fields out of a form, as tidy text.
export function readFields<Name extends string>(
  form: FormData,
  names: readonly Name[],
): Partial<Record<Name, string>> {
  const values: Partial<Record<Name, string>> = {};
  for (const field of names) {
    const value = form.get(field);
    // Browsers send line breaks as \r\n. \0 cannot be stored in the database.
    if (typeof value === "string") {
      values[field] = value.replaceAll("\r\n", "\n").replaceAll("\0", "").trim();
    }
  }
  return values;
}

// Turns a saved application back into text for the edit form.
export function toFormValues(application: Application): FormValues {
  return Object.fromEntries(FIELDS.map((field) => [field, application[field] ?? ""]));
}

export function parseApplication(
  values: FormValues,
  now = new Date(),
): { data: ApplicationInput } | { errors: FieldErrors } {
  const errors: FieldErrors = {};
  const text = (field: Field) => values[field] || null;

  if (!values.company) errors.company = "Enter the company name.";
  if (!values.position) errors.position = "Enter the position you applied for.";

  if (!values.date_applied) {
    errors.date_applied = "Enter the date you applied.";
  } else if (!isRealDate(values.date_applied)) {
    errors.date_applied = "Enter a real date.";
  } else {
    // The server may be a day behind the person, so allow one extra day.
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (values.date_applied > tomorrow) {
      errors.date_applied = "The date you applied cannot be in the future.";
    }
  }

  for (const field of ["interview_date", "follow_up_date"] as const) {
    const value = values[field];
    if (value && !isRealDate(value)) errors[field] = "Enter a real date, or leave it empty.";
  }

  const status = values.status || "no_response";
  if (!isStatus(status)) errors.status = "Choose a status from the list.";
  if (values.work_type && !Object.hasOwn(WORK_TYPE_LABELS, values.work_type)) {
    errors.work_type = "Choose a work type from the list.";
  }

  const jobLink = values.job_link ? cleanLink(values.job_link) : null;
  if (values.job_link && !jobLink) {
    errors.job_link = "Enter a web address, such as https://company.com/jobs.";
  }

  if (values.contact_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.contact_email)) {
    errors.contact_email = "Enter an email address, such as name@company.com.";
  }

  for (const [field, max] of Object.entries(MAX_LENGTH) as [Field, number][]) {
    const length = (field === "job_link" ? jobLink : values[field])?.length ?? 0;
    if (length > max) errors[field] = `Use ${max} characters or fewer. This has ${length}.`;
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    data: {
      company: values.company!,
      position: values.position!,
      date_applied: values.date_applied!,
      status: status as ApplicationStatus,
      location: text("location"),
      work_type: text("work_type") as WorkType | null,
      allowance: text("allowance"),
      source: text("source"),
      job_link: jobLink,
      contact_name: text("contact_name"),
      contact_email: text("contact_email"),
      interview_date: text("interview_date"),
      follow_up_date: text("follow_up_date"),
      notes: text("notes"),
    },
  };
}

// Accepts "company.com/jobs" by adding https://. Refuses anything that is not
// a normal web address, because "javascript:" links can run code when clicked.
export function cleanLink(value: string): string | null {
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) && !/^[^/:]+\.[^/:]+:\d/.test(value);
  const link = hasScheme ? value : `https://${value}`;
  try {
    const url = new URL(link);
    const isWeb = url.protocol === "https:" || url.protocol === "http:";
    return isWeb && url.hostname.includes(".") && !/\s/.test(link) ? link : null;
  } catch {
    return null;
  }
}
