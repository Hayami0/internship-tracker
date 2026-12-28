import { readFields } from "./applications";
import type { InterviewNoteRow } from "./database.types";
import { isRealDate } from "./dates";

export const NOTE_LABELS = {
  questions: "Questions they asked",
  answers: "My answers",
  improve: "What to improve",
} as const;

const TEXTS = ["questions", "answers", "improve"] as const;
const FIELDS = ["held_on", ...TEXTS] as const;
type NoteField = (typeof FIELDS)[number];
export type NoteValues = Partial<Record<NoteField, string>>;
export type NoteErrors = Partial<Record<NoteField, string>>;
export type NoteInput = Pick<InterviewNoteRow, NoteField>;
export type InterviewNote = NoteInput & { id: string };

const MAX = 5000; // the same limit as the database

export const readNote = (form: FormData): NoteValues => readFields(form, FIELDS);

export function parseNote(values: NoteValues): { data: NoteInput } | { errors: NoteErrors } {
  const errors: NoteErrors = {};
  if (!values.held_on) errors.held_on = "Enter the date of the interview.";
  else if (!isRealDate(values.held_on)) errors.held_on = "Enter a real date.";
  if (!TEXTS.some((field) => values[field])) errors.questions = "Fill in at least one of the three boxes.";
  for (const field of TEXTS) {
    const length = values[field]?.length ?? 0;
    if (length > MAX) errors[field] = `Use ${MAX} characters or fewer. This has ${length}.`;
  }
  if (Object.keys(errors).length > 0) return { errors };
  return {
    data: {
      held_on: values.held_on!,
      questions: values.questions || null,
      answers: values.answers || null,
      improve: values.improve || null,
    },
  };
}

// For the backup file.
export function describeNotes(notes: NoteInput[]): string {
  return notes
    .toSorted((a, b) => (a.held_on < b.held_on ? -1 : 1))
    .map((note) =>
      [note.held_on, ...TEXTS.flatMap((f) => (note[f] ? [`${NOTE_LABELS[f]}: ${note[f]}`] : []))].join("\n"),
    )
    .join("\n\n");
}
