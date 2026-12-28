import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { createApplication } from "../actions";
import { ApplicationForm } from "../application-form";

export const metadata: Metadata = { title: "Add application" };

export default async function NewApplicationPage() {
  await requireUser();
  return (
    <>
      <PageHeader title="Add application" />
      <PageBody>
        <ApplicationForm
          save={createApplication}
          submitLabel="Add application"
          cancelHref="/applications"
        />
      </PageBody>
    </>
  );
}
