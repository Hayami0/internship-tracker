import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/page-header";
import { getApplication } from "@/lib/get-application";
import { NoteForm } from "../note-form";

export const metadata: Metadata = { title: "Add interview notes" };

export default async function NewNotePage({
  params,
}: PageProps<"/applications/[id]/interviews/new">) {
  const application = await getApplication((await params).id);
  return (
    <>
      <PageHeader title="Add interview notes">
        <p className="mt-2 text-xl wrap-anywhere">{application.company}</p>
      </PageHeader>
      <PageBody>
        <p className="mb-6 max-w-prose text-lg">
          Write them down soon after the interview, while you still remember. One box is enough.
        </p>
        <NoteForm
          applicationId={application.id}
          noteId={null}
          interviewDate={application.interview_date}
          serverToday={new Date().toISOString().slice(0, 10)}
          submitLabel="Save notes"
        />
      </PageBody>
    </>
  );
}
