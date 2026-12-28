"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { BEFORE_APPLYING, SAFETY, countDone } from "@/lib/checks";
import type { SavedJobRow } from "@/lib/database.types";
import { formatDate, localToday } from "@/lib/dates";
import { closingText, sortJobs } from "@/lib/saved-jobs";
import { useClock } from "@/lib/use-clock";
import { applyToJob } from "./actions";

type Job = Omit<SavedJobRow, "user_id">;

export function JobList({ jobs, serverToday }: { jobs: Job[]; serverToday: string }) {
  const { today } = useClock(serverToday);
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 text-muted">
        <p className="max-w-prose">These do not count in your response rate until you apply.</p>
        {/* A plain link, because this is a file and not a page. */}
        <a
          href="/export/to-apply"
          className="inline-flex min-h-11 items-center font-bold text-brand-text underline sm:ml-auto"
        >
          Download list as CSV
        </a>
      </div>
      <ul className="mt-2 divide-y-2 divide-line/30">
        {sortJobs(jobs, today).map((job) => (
          <JobRow key={job.id} job={job} today={today} />
        ))}
      </ul>
    </>
  );
}

function JobRow({ job, today }: { job: Job; today: string }) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const { text, soon } = closingText(job.closes_on, today);

  function apply() {
    startTransition(async () => {
      const result = await applyToJob(job.id, localToday());
      setMessage(result?.message ?? "");
    });
  }

  return (
    <li className="grid gap-x-6 gap-y-3 py-4 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-center">
      <div className="min-w-0">
        <p className="text-lg font-bold wrap-anywhere">{job.company}</p>
        <p className="text-muted wrap-anywhere">{job.position}</p>
        {job.checks.includes("payment_asked") ? (
          <p className="font-bold text-danger">They asked for payment. Do not pay.</p>
        ) : (
          <p className="text-muted">{countDone(job.checks, [...BEFORE_APPLYING, ...SAFETY])}</p>
        )}
        {job.job_link && (
          <a
            href={job.job_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center pt-1 font-bold text-brand-text underline"
          >
            Open job advert
            <span className="sr-only"> of {job.company} (opens in a new tab)</span>
          </a>
        )}
      </div>
      <p>
        <span className={soon ? "font-bold" : "text-muted"}>{text}</span>
        {job.closes_on && (
          <span className="block text-muted">{formatDate(job.closes_on)}</span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          type="button"
          disabled={pending}
          onClick={apply}
          className="min-h-12 rounded-full bg-action px-6 pt-1 font-bold text-white disabled:opacity-70"
        >
          {pending ? "Saving…" : "I applied"}
          <span className="sr-only"> to {job.company}</span>
        </button>
        <Link
          href={`/applications/to-apply/${job.id}`}
          className="inline-flex min-h-12 items-center pt-1 font-bold underline"
        >
          Check and edit
          <span className="sr-only"> {job.company}</span>
        </Link>
      </div>
      <p role="alert" className="font-bold text-danger empty:hidden md:col-span-3">
        {message}
      </p>
    </li>
  );
}
