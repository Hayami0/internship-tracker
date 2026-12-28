import { expect, test } from "vitest";
import { closingText, openJobs, parseJob, readJob, sortJobs, type ListedJob } from "./saved-jobs";

const today = "2026-12-28";
const job = (company: string, closes_on: string | null, created_at = "2026-12-01"): ListedJob => ({
  id: company,
  company,
  position: "Intern",
  closes_on,
  created_at,
});

const JOBS = [
  job("no date, older", null, "2026-12-01"),
  job("closed long ago", "2026-12-01"),
  job("next month", "2027-01-20"),
  job("closed yesterday", "2026-12-27"),
  job("today", today),
  job("no date, newer", null, "2026-12-05"),
];

test("closing soonest first, then no date, then closed", () => {
  expect(sortJobs(JOBS, today).map((j) => j.company)).toEqual([
    "today",
    "next month",
    "no date, newer",
    "no date, older",
    "closed yesterday",
    "closed long ago",
  ]);
  expect(openJobs(JOBS, today)).toHaveLength(4);
});

test.each([
  [null, "No closing date", false],
  ["2026-12-28", "Closes today", true],
  ["2026-12-29", "Closes tomorrow", true],
  ["2027-01-04", "Closes in 7 days", true],
  ["2027-01-05", "Closes in 8 days", false],
  ["2026-12-27", "Closed yesterday", false],
  ["2026-12-20", "Closed 8 days ago", false],
])("%s: %s", (date, text, soon) => {
  expect(closingText(date, today)).toEqual({ text, soon });
});

test("company and position are enough", () => {
  expect(parseJob({ company: "Kite", position: "Intern", closes_on: "", job_link: "" })).toEqual({
    data: { company: "Kite", position: "Intern", closes_on: null, job_link: null },
  });
  expect(parseJob({ company: "Kite", position: "Intern", job_link: "kite.com/jobs" })).toMatchObject({
    data: { job_link: "https://kite.com/jobs" },
  });
});

test("reports every mistake at once", () => {
  const result = parseJob({ closes_on: "2026-02-30", job_link: "javascript:alert(1)" });
  expect("errors" in result && Object.keys(result.errors)).toEqual([
    "company",
    "position",
    "closes_on",
    "job_link",
  ]);
  expect(parseJob({ company: "x".repeat(121), position: "Intern" })).toHaveProperty("errors.company");
});

test("ignores fields that are not ours", () => {
  const form = new FormData();
  form.set("company", " Kite ");
  form.set("user_id", "someone-else");
  expect(readJob(form)).toEqual({ company: "Kite" });
});
