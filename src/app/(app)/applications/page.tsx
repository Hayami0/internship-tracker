import type { Metadata } from "next";
import Link from "next/link";
import { AddLink, PageBody, PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("applications")
    .select("id, company, position, date_applied, status")
    .order("date_applied", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load the applications", { cause: error });

  return (
    <>
      <PageHeader active="Applications" title="Applications">
        <AddLink />
      </PageHeader>
      <PageBody>
        {data.length === 0 ? (
          <p className="max-w-prose text-lg">
            Nothing here yet. Add the first internship you applied for. You only need the company,
            the position and the date.
          </p>
        ) : (
          <ul className="divide-y-2 divide-line/30">
            {data.map((a) => (
              <li
                key={a.id}
                className="relative grid gap-x-6 gap-y-2 py-4 md:grid-cols-[minmax(0,1fr)_10rem_10rem] md:items-center"
              >
                <div className="min-w-0">
                  {/* The link's ::after covers the row, so the whole row can be tapped. */}
                  <Link
                    href={`/applications/${a.id}`}
                    className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 hover:underline"
                  >
                    {a.company}
                  </Link>
                  <p className="text-muted wrap-anywhere">{a.position}</p>
                </div>
                <p>
                  <span className="text-muted md:sr-only">Applied </span>
                  {formatDate(a.date_applied)}
                </p>
                <p>
                  <StatusBadge status={a.status} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </>
  );
}
