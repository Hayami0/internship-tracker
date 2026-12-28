import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/page-header";
import { StatusChanger } from "@/components/status-changer";
import { WORK_TYPE_LABELS } from "@/lib/applications";
import { formatDate } from "@/lib/dates";
import { getApplication } from "@/lib/get-application";
import { Checks } from "../checks";
import { DeleteButton } from "./delete-button";
import { FollowUp } from "./follow-up";
import { InterviewNotes } from "./interview-notes";
import { StatusHistory } from "./status-history";

export const metadata: Metadata = { title: "Application" };

const link = "font-bold text-brand-text underline";

export default async function ApplicationPage({
  params,
  searchParams,
}: PageProps<"/applications/[id]">) {
  const a = await getApplication((await params).id);
  const serverToday = new Date().toISOString().slice(0, 10);

  // Only fields with something in them are shown.
  const details: [string, React.ReactNode][] = [
    ["Date applied", formatDate(a.date_applied)],
    ["Interview date", a.interview_date && formatDate(a.interview_date)],
    ["Follow-up date", a.follow_up_date && formatDate(a.follow_up_date)],
    ["Location", a.location],
    ["Work type", a.work_type && WORK_TYPE_LABELS[a.work_type]],
    ["Allowance", a.allowance],
    ["Where you found it", a.source],
    [
      "Job link",
      a.job_link && (
        <a href={a.job_link} target="_blank" rel="noopener noreferrer" className={link}>
          {a.job_link}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    ],
    ["Contact name", a.contact_name],
    [
      "Contact email",
      a.contact_email && (
        <a href={`mailto:${encodeURIComponent(a.contact_email).replace("%40", "@")}`} className={link}>
          {a.contact_email}
        </a>
      ),
    ],
  ];

  return (
    <>
      <PageHeader title={a.company}>
        <p className="mt-2 text-xl wrap-anywhere">{a.position}</p>
      </PageHeader>
      <PageBody>
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="text-xl">
            <StatusChanger id={a.id} company={a.company} status={a.status} />
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/applications/${a.id}/edit`}
              className="inline-flex min-h-12 items-center rounded-full bg-action px-8 pt-1 font-bold text-white"
            >
              Edit
            </Link>
            <DeleteButton id={a.id} company={a.company} position={a.position} />
          </div>
        </div>
        <FollowUp
          application={a}
          startOpen={(await searchParams).write !== undefined}
          serverToday={serverToday}
        />
        <dl className="mt-8 grid gap-x-8 gap-y-5 md:grid-cols-3">
          {details.map(
            ([label, value]) =>
              value && (
                <div key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-lg wrap-anywhere">{value}</dd>
                </div>
              ),
          )}
        </dl>
        {/* A declined one needs no more checks, unless payment was asked. */}
        {(a.status !== "declined" || a.checks.includes("payment_asked")) && (
          <Checks
            target="applications"
            id={a.id}
            checks={a.checks}
            before={a.status === "got_response" || a.status === "accepted" ? "accepting" : null}
          />
        )}
        {a.notes && (
          <section className="mt-10 max-w-prose">
            <h2 className="text-xl font-extrabold">Notes</h2>
            <p className="mt-2 text-lg wrap-anywhere whitespace-pre-wrap">{a.notes}</p>
          </section>
        )}
        {/* Without a reply or an interview date there is nothing to write yet. */}
        {(a.status !== "no_response" || a.interview_date || a.interview_notes.length > 0) && (
          <InterviewNotes id={a.id} notes={a.interview_notes} />
        )}
        <StatusHistory changes={a.status_history} serverToday={serverToday} />
      </PageBody>
    </>
  );
}
