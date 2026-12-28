"use client";

import Link from "next/link";
import { AddLink, PageBody, PageHeader } from "@/components/page-header";
import { StatusIcon } from "@/components/status-badge";
import { STATUS_LABELS } from "@/lib/applications";
import { buildDashboard, type Dashboard, type DashboardRow } from "@/lib/dashboard";
import type { ApplicationStatus } from "@/lib/database.types";
import type { ListedJob } from "@/lib/saved-jobs";
import { useClock } from "@/lib/use-clock";
import { ClosingSoon } from "./closing-soon";
import { PlacementDeadline } from "./placement-deadline";
import { WaitingLines } from "./waiting-lines";
import { WeeklyGoal } from "./weekly-goal";

type Props = {
  rows: DashboardRow[];
  savedJobs: ListedJob[];
  goal: number | null;
  deadline: string | null;
  serverToday: string;
};

export function DashboardView({ rows, savedJobs, goal, deadline, serverToday }: Props) {
  const { today, timeZone } = useClock(serverToday);
  const dashboard = buildDashboard(rows, today, timeZone);
  const { attention, others, axis } = dashboard;

  return (
    <>
      <PageHeader active="Dashboard" title={dashboard.title}>
        <AddLink />
      </PageHeader>
      <PageBody>
        {rows.length === 0 ? (
          <>
            <p className="max-w-prose text-lg">
              Add the first internship you applied for. You only need the company, the position and
              the date.
            </p>
            <div className="mt-10">
              <PlacementDeadline deadline={deadline} today={today} />
            </div>
            <ClosingSoon jobs={savedJobs} today={today} />
          </>
        ) : (
          <>
            <Numbers dashboard={dashboard} />
            <Link
              href="/what-works"
              className="mt-4 inline-flex min-h-11 items-center pt-1 font-bold text-brand-text underline"
            >
              See what works for me
            </Link>
            <div className="mt-6 grid gap-x-12 gap-y-10 lg:grid-cols-2">
              <WeeklyGoal goal={goal} dates={rows.map((row) => row.date_applied)} today={today} />
              <PlacementDeadline deadline={deadline} today={today} />
            </div>
            <ClosingSoon jobs={savedJobs} today={today} />
            <section className="mt-10">
              <h2 className="text-2xl font-extrabold">Needs attention</h2>
              {attention.length === 0 ? (
                <p className="mt-2 text-lg">Nothing needs your attention today.</p>
              ) : (
                <WaitingLines lines={attention} axis={axis} important />
              )}
            </section>
            {others.length > 0 && (
              <section className="mt-9">
                <h2 className="text-2xl font-extrabold">Everything else</h2>
                <WaitingLines lines={others} axis={axis} />
              </section>
            )}
            <p className="mt-8 max-w-prose text-muted">
              Each line starts on the day you applied and ends on the day the status last changed
              here. Lines without a reply keep growing until today. An open circle is an interview.
            </p>
          </>
        )}
      </PageBody>
    </>
  );
}

function Numbers({ dashboard }: { dashboard: Dashboard }) {
  const number = "block text-3xl leading-none font-extrabold";
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
      {(Object.keys(STATUS_LABELS) as ApplicationStatus[]).map((status) => (
        <li key={status}>
          <Link
            href={`/applications?status=${status}`}
            className="flex min-h-11 items-center gap-3 hover:underline"
          >
            <StatusIcon status={status} className="size-10" />
            <span>
              <span className={number}>{dashboard.counts[status]}</span> {STATUS_LABELS[status]}
            </span>
          </Link>
        </li>
      ))}
      <li>
        <span className={number}>{dashboard.total}</span> In total
      </li>
      <li>
        <span className={number}>{dashboard.responseRate}</span> Response rate
      </li>
    </ul>
  );
}
