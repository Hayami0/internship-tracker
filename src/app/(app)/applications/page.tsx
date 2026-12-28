import type { Metadata } from "next";
import { AddLink, PageBody, PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { ApplicationList } from "./application-list";
import { Tabs } from "./tabs";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const { supabase } = await requireUser();
  const [{ data, error }, saved] = await Promise.all([
    supabase
      .from("applications")
      .select("id, company, position, location, date_applied, status")
      .order("date_applied", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("saved_jobs").select("id", { count: "exact", head: true }),
  ]);
  if (error) throw new Error("Could not load the applications", { cause: error });

  return (
    <>
      <PageHeader active="Applications" title="Applications">
        <AddLink />
      </PageHeader>
      <PageBody>
        <Tabs active="applied" applied={data.length} toApply={saved.count} />
        {data.length === 0 ? (
          <p className="max-w-prose text-lg">
            Nothing here yet. Add the first internship you applied for. You only need the company,
            the position and the date.
          </p>
        ) : (
          <ApplicationList rows={data} />
        )}
      </PageBody>
    </>
  );
}
