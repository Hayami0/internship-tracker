import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { PageBody, PageHeader } from "@/components/page-header";
import { isId } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { Checks } from "../../checks";
import { deleteJob } from "../actions";
import { JobForm } from "../job-form";

export const metadata: Metadata = { title: "Saved internship" };

export default async function EditJobPage({ params }: PageProps<"/applications/to-apply/[id]">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  if (!isId(id)) notFound();
  const { data: job, error } = await supabase
    .from("saved_jobs")
    .select("company, position, closes_on, job_link, checks")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load the saved internship", { cause: error });
  if (!job) notFound();

  return (
    <>
      <PageHeader title={job.company}>
        <p className="mt-2 text-xl wrap-anywhere">{job.position}</p>
      </PageHeader>
      <PageBody>
        <Checks target="saved_jobs" id={id} checks={job.checks} before="applying" />
        <h2 className="mt-12 mb-3 text-xl font-extrabold">Details</h2>
        <JobForm
          id={id}
          saved={{
            company: job.company,
            position: job.position,
            closes_on: job.closes_on ?? "",
            job_link: job.job_link ?? "",
          }}
          submitLabel="Save changes"
        />
        <section className="mt-12">
          <h2 className="mb-3 text-xl font-extrabold">Not interested any more?</h2>
          <ConfirmButton
            button="Delete"
            title={`Delete ${job.company}?`}
            confirm="Delete internship"
            action={deleteJob.bind(null, id)}
          >
            {job.position} will be deleted from your list for good. You cannot undo this.
          </ConfirmButton>
        </section>
      </PageBody>
    </>
  );
}
