import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { Tabs } from "../tabs";
import { JobList } from "./job-list";

export const metadata: Metadata = { title: "To apply" };

export default async function ToApplyPage() {
  const { supabase } = await requireUser();
  const [{ data, error }, applications] = await Promise.all([
    supabase.from("saved_jobs").select("id, company, position, job_link, closes_on, checks, created_at"),
    supabase.from("applications").select("id", { count: "exact", head: true }),
  ]);
  if (error) throw new Error("Could not load the to-apply list", { cause: error });

  return (
    <>
      <PageHeader active="Applications" title="To apply">
        <Link
          href="/applications/to-apply/new"
          className="mt-5 inline-flex min-h-12 items-center rounded-full bg-white px-6 pt-1 font-bold text-brand"
        >
          Save an internship
        </Link>
      </PageHeader>
      <PageBody>
        <Tabs active="toApply" applied={applications.count} toApply={data.length} />
        {data.length === 0 ? (
          <p className="max-w-prose text-lg">
            Found an internship but not ready to apply? Save it here with its closing date. The one
            that closes first is always on top.
          </p>
        ) : (
          <JobList jobs={data} serverToday={new Date().toISOString().slice(0, 10)} />
        )}
      </PageBody>
    </>
  );
}
