import { expect, test } from "vitest";
import { applicationsToCsv, csvCell, savedJobsToCsv, type ExportRow } from "./csv";

const row: ExportRow = {
  id: "1",
  user_id: "owner",
  company: "Kite, \"and\" Co",
  position: "Intern",
  date_applied: "2026-12-05",
  status: "got_response",
  location: null,
  work_type: "on_site",
  allowance: "RM1,200/month",
  source: null,
  job_link: "https://kite.example/jobs",
  contact_name: null,
  contact_email: null,
  interview_date: "2027-01-02",
  follow_up_date: null,
  checks: ["ssm", "no_payment"],
  notes: "First line\nSecond line 你好",
  created_at: "2026-12-05T03:00:00+00:00",
  updated_at: "2026-12-14T03:00:00+00:00",
  interview_notes: [
    { held_on: "2026-12-15", questions: null, answers: "=Teamwork", improve: null },
  ],
  follow_ups: [{ sent_on: "2026-12-20" }, { sent_on: "2026-12-12" }],
  status_history: [
    { status: "got_response", changed_at: "2026-12-14T03:00:00.123+00:00" },
    { status: "no_response", changed_at: "2026-12-05T03:00:00+00:00" },
  ],
};

test.each([
  ["plain", '"plain"'],
  ['say "hi"', '"say ""hi"""'],
  ["a,b", '"a,b"'],
  ["two\nlines", '"two\nlines"'],
  [null, '""'],
  ["a=b", '"a=b"'],
  ["name@company.com", '"name@company.com"'],
])("writes %j safely", (value, cell) => {
  expect(csvCell(value)).toBe(cell);
});

test.each(["=1+1", "+60 12", "-5", "@SUM(A1)", " =1+1", "\t=1", "＝1+1", "\n=1"])(
  "%j cannot run as a formula",
  (value) => {
    expect(csvCell(value)).toBe(`"'${value}"`);
  },
);

test("one heading line and one line per application", () => {
  const csv = applicationsToCsv([row]);
  // Excel needs this invisible mark to show letters such as é or 你 correctly.
  expect(csv.startsWith("\uFEFF")).toBe(true);
  const [heading, ...lines] = csv.slice(1).split("\r\n");
  expect(heading).toBe(
    '"Company","Position","Date applied","Status","Location","Work type","Allowance","Where found","Job link","Contact name","Contact email","Interview date","Follow-up date","Notes","Status history (UTC)","Follow-ups sent","Checks","Interview notes"',
  );
  expect(lines).toEqual([
    '"Kite, ""and"" Co","Intern","2026-12-05","Got Response","","On-site","RM1,200/month","","https://kite.example/jobs","","","2027-01-02","","First line\nSecond line 你好","2026-12-05 03:00 No Response; 2026-12-14 03:00 Got Response","2026-12-12; 2026-12-20","Company found in SSM; No payment asked","2026-12-15\nMy answers: =Teamwork"',
    "",
  ]);
  expect(csv).not.toContain("owner");
});

test("no applications still gives the headings", () => {
  expect(applicationsToCsv([]).split("\r\n")).toHaveLength(2);
});

test("the to-apply list has its own backup", () => {
  const saved = {
    id: "1",
    user_id: "owner",
    company: "=Kite",
    position: "Intern",
    job_link: null,
    closes_on: "2027-01-05",
    checks: [],
    created_at: "2026-12-05T03:00:00+00:00",
  };
  expect(savedJobsToCsv([saved]).slice(1).split("\r\n")).toEqual([
    '"Company","Position","Closing date","Job link","Checks"',
    `"'=Kite","Intern","2027-01-05","",""`,
    "",
  ]);
});
