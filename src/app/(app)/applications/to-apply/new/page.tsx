import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { JobForm } from "../job-form";

export const metadata: Metadata = { title: "Save for later" };

export default async function NewJobPage() {
  await requireUser();
  return (
    <>
      <PageHeader title="Save for later" />
      <PageBody>
        <JobForm id={null} submitLabel="Save internship" />
      </PageBody>
    </>
  );
}
