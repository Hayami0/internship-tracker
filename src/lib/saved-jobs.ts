import { cleanLink, readFields } from "./applications";
import type { SavedJobRow } from "./database.types";
import { daysBetween, isRealDate } from "./dates";

// Internships you want to apply for but have not yet. They are not
// applications, so they never count in the numbers on the dashboard.

const FIELDS = ["company", "position", "closes_on", "job_link"] as const;
type JobField = (typeof FIELDS)[number];
export type JobValues = Partial<Record<JobField, string>>;
export type JobErrors = Partial<Record<JobField, string>>;
export type JobInput = Pick<SavedJobRow, JobField>;
export type ListedJob = Pick<SavedJobRow, "id" | "company" | "position" | "closes_on" | "created_at">;

export const readJob = (form: FormData): JobValues => readFields(form, FIELDS);

export function parseJob(values: JobValues): { data: JobInput } | { errors: JobErrors } {
  const errors: JobErrors = {};
  const { company = "", position = "", closes_on, job_link } = values;

  if (!company) errors.company = "Enter the company name.";
  else if (company.length > 120) errors.company = "Use 120 characters or fewer.";
  if (!position) errors.position = "Enter the position.";
  else if (position.length > 120) errors.position = "Use 120 characters or fewer.";
  if (closes_on && !isRealDate(closes_on)) {
    errors.closes_on = "Enter a real date, or leave it empty.";
  }
  const link = job_link ? cleanLink(job_link) : null;
  if (job_link && !link) errors.job_link = "Enter a web address, such as https://company.com/jobs.";
  else if (link && link.length > 2000) errors.job_link = "This address is too long.";

  if (Object.keys(errors).length > 0) return { errors };
  return { data: { company, position, closes_on: closes_on || null, job_link: link } };
}

const isClosed = (job: { closes_on: string | null }, today: string) =>
  job.closes_on !== null && job.closes_on < today;

export const openJobs = <Job extends ListedJob>(jobs: Job[], today: string): Job[] =>
  sortJobs(jobs, today).filter((job) => !isClosed(job, today));

// Closing soonest first, then those without a date, and closed ones at the end.
export function sortJobs<Job extends ListedJob>(jobs: Job[], today: string): Job[] {
  const group = (job: Job) => (isClosed(job, today) ? 2 : job.closes_on ? 0 : 1);
  return jobs.toSorted((a, b) => {
    if (group(a) !== group(b)) return group(a) - group(b);
    const [x, y] = [a.closes_on ?? "", b.closes_on ?? ""];
    if (x !== y) return x < y === (group(a) === 0) ? -1 : 1;
    return a.created_at < b.created_at ? 1 : -1;
  });
}

export function closingText(closesOn: string | null, today: string) {
  if (!closesOn) return { text: "No closing date", soon: false };
  const left = daysBetween(today, closesOn);
  if (left < 0) return { text: left === -1 ? "Closed yesterday" : `Closed ${-left} days ago`, soon: false };
  const when = left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${left} days`;
  return { text: `Closes ${when}`, soon: left <= 7 };
}
