import { STATUS_LABELS, WORK_TYPE_LABELS, type Application } from "./applications";
import { describeChecks } from "./checks";
import { describeNotes, type NoteInput } from "./interview-notes";
import type { ApplicationStatus, SavedJobRow } from "./database.types";

export type ExportRow = Application & {
  status_history: { status: ApplicationStatus; changed_at: string }[];
  follow_ups: { sent_on: string }[];
  interview_notes: NoteInput[];
};

type Columns<Row> = [heading: string, value: (row: Row) => string | null][];

const COLUMNS: Columns<ExportRow> = [
  ["Company", (row) => row.company],
  ["Position", (row) => row.position],
  ["Date applied", (row) => row.date_applied],
  ["Status", (row) => STATUS_LABELS[row.status]],
  ["Location", (row) => row.location],
  ["Work type", (row) => row.work_type && WORK_TYPE_LABELS[row.work_type]],
  ["Allowance", (row) => row.allowance],
  ["Where found", (row) => row.source],
  ["Job link", (row) => row.job_link],
  ["Contact name", (row) => row.contact_name],
  ["Contact email", (row) => row.contact_email],
  ["Interview date", (row) => row.interview_date],
  ["Follow-up date", (row) => row.follow_up_date],
  ["Notes", (row) => row.notes],
  ["Status history (UTC)", (row) => describeHistory(row.status_history)],
  ["Follow-ups sent", (row) => row.follow_ups.map((f) => f.sent_on).sort().join("; ")],
  ["Checks", (row) => describeChecks(row.checks)],
  ["Interview notes", (row) => describeNotes(row.interview_notes)],
];

const SAVED_COLUMNS: Columns<SavedJobRow> = [
  ["Company", (row) => row.company],
  ["Position", (row) => row.position],
  ["Closing date", (row) => row.closes_on],
  ["Job link", (row) => row.job_link],
  ["Checks", (row) => describeChecks(row.checks)],
];

export const applicationsToCsv = (rows: ExportRow[]) => toCsv(COLUMNS, rows);
export const savedJobsToCsv = (rows: SavedJobRow[]) => toCsv(SAVED_COLUMNS, rows);

export function csvDownload(csv: string, name: string): Response {
  const today = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-${today}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

function toCsv<Row>(columns: Columns<Row>, rows: Row[]): string {
  const lines = [
    columns.map(([heading]) => csvCell(heading)),
    ...rows.map((row) => columns.map(([, value]) => csvCell(value(row)))),
  ];
  // The invisible first character tells Excel the file is UTF-8, so é and 你 work.
  return "\uFEFF" + lines.map((cells) => cells.join(",") + "\r\n").join("");
}

// Quotes keep commas and line breaks inside one cell. Spreadsheets run text
// that starts with = + - or @ as a formula, so a ' in front makes it plain text.
export function csvCell(value: string | null): string {
  const text = value ?? "";
  const safe = /^\s*[=+\-@＝＋－＠]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

function describeHistory(history: ExportRow["status_history"]): string {
  return history
    .map(({ status, changed_at }) => ({ status, at: new Date(changed_at) }))
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .map(({ status, at }) => `${at.toISOString().slice(0, 16).replace("T", " ")} ${STATUS_LABELS[status]}`)
    .join("; ");
}
