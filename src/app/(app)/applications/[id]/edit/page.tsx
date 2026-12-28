import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/page-header";
import { toFormValues } from "@/lib/applications";
import { getApplication } from "@/lib/get-application";
import { updateApplication } from "../../actions";
import { ApplicationForm } from "../../application-form";

export const metadata: Metadata = { title: "Edit application" };

export default async function EditApplicationPage({
  params,
}: PageProps<"/applications/[id]/edit">) {
  const application = await getApplication((await params).id);
  return (
    <>
      <PageHeader title={`Edit ${application.company}`} />
      <PageBody>
        <ApplicationForm
          // bind() fills in the ID now, so the form only has to send the fields.
          save={updateApplication.bind(null, application.id)}
          saved={toFormValues(application)}
          submitLabel="Save changes"
          cancelHref={`/applications/${application.id}`}
        />
      </PageBody>
    </>
  );
}
