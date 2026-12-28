import Link from "next/link";
import { formatDate } from "@/lib/dates";
import { NOTE_LABELS, type InterviewNote } from "@/lib/interview-notes";

const link =
  "inline-flex min-h-11 items-center pt-1 font-bold text-brand-text underline";

export function InterviewNotes({ id, notes }: { id: string; notes: InterviewNote[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-extrabold">Interview notes</h2>
      {notes.length > 0 && (
        <ul className="divide-y-2 divide-line/30">
          {notes.map((note) => (
            <li key={note.id} className="py-3">
              <div className="flex flex-wrap items-center gap-x-6">
                <h3 className="pt-1 text-lg font-bold">{formatDate(note.held_on)}</h3>
                <Link href={`/applications/${id}/interviews/${note.id}`} className={link}>
                  Edit
                  <span className="sr-only"> notes from {formatDate(note.held_on)}</span>
                </Link>
              </div>
              <dl className="grid gap-x-8 gap-y-4 md:grid-cols-3">
                {(["questions", "answers", "improve"] as const).map(
                  (field) =>
                    note[field] && (
                      <div key={field}>
                        <dt className="text-muted">{NOTE_LABELS[field]}</dt>
                        <dd className="text-lg wrap-anywhere whitespace-pre-wrap">{note[field]}</dd>
                      </div>
                    ),
                )}
              </dl>
            </li>
          ))}
        </ul>
      )}
      <Link href={`/applications/${id}/interviews/new`} className={link}>
        Add interview notes
      </Link>
    </section>
  );
}
