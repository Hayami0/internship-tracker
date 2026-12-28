import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { PageBody, PageHeader } from "@/components/page-header";
import { formatDate } from "@/lib/dates";
import { getApplication } from "@/lib/get-application";
import { deleteNote } from "../actions";
import { NoteForm } from "../note-form";

export const metadata: Metadata = { title: "Edit interview notes" };

export default async function EditNotePage({
  params,
}: PageProps<"/applications/[id]/interviews/[noteId]">) {
  const { id, noteId } = await params;
  const application = await getApplication(id);
  const note = application.interview_notes.find((n) => n.id === noteId);
  if (!note) notFound();

  return (
    <>
      <PageHeader title="Edit interview notes">
        <p className="mt-2 text-xl wrap-anywhere">{application.company}</p>
      </PageHeader>
      <PageBody>
        <NoteForm
          applicationId={application.id}
          noteId={note.id}
          saved={{
            held_on: note.held_on,
            questions: note.questions ?? "",
            answers: note.answers ?? "",
            improve: note.improve ?? "",
          }}
          serverToday={new Date().toISOString().slice(0, 10)}
          submitLabel="Save changes"
        />
        <div className="mt-12">
          <ConfirmButton
            button="Delete notes"
            title="Delete these notes?"
            confirm="Delete notes"
            action={deleteNote.bind(null, application.id, note.id)}
          >
            Your notes from {formatDate(note.held_on)} will be deleted for good. The application
            stays.
          </ConfirmButton>
        </div>
      </PageBody>
    </>
  );
}
