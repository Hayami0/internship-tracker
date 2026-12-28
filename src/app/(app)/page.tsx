import type { Metadata } from "next";
import Link from "next/link";
import { AddLink, PageBody, PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { supabase } = await requireUser();
  const { count, error } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error("Could not count the applications", { cause: error });

  return (
    <>
      <PageHeader
        active="Dashboard"
        title={
          count
            ? `You are tracking ${count} ${count === 1 ? "application" : "applications"}`
            : "No applications yet"
        }
      >
        <AddLink />
      </PageHeader>
      <PageBody>
        <p className="max-w-prose text-lg">
          {count ? (
            <Link href="/applications" className="font-bold text-brand-text underline">
              See all your applications
            </Link>
          ) : (
            "Add the first internship you applied for. You only need the company, the position and the date."
          )}
        </p>
      </PageBody>
    </>
  );
}
