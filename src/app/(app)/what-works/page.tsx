import type { Metadata } from "next";
import { AddLink, PageBody, PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import {
  ENOUGH,
  describeCount,
  percent,
  whatWorks,
  type Comparison,
  type Group,
  type ReplyRow,
} from "@/lib/what-works";

export const metadata: Metadata = { title: "What works for me" };

const PAGE = 500; // Supabase returns at most 1,000 rows at once.

export default async function WhatWorksPage() {
  const { supabase } = await requireUser();
  const rows: ReplyRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("applications")
      .select("status, source, position, location")
      .order("date_applied", { ascending: false })
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error("Could not load what works", { cause: error });
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  const { overall, source, position, location } = whatWorks(rows);

  return (
    <>
      <PageHeader title="What works for me">{overall.total === 0 && <AddLink />}</PageHeader>
      <PageBody>
        {overall.total === 0 ? (
          <p className="max-w-prose text-lg">
            Add your applications first. Then this page shows where your replies come from.
          </p>
        ) : (
          <>
            <p className="max-w-prose text-lg">
              Overall you got <b>{describeCount(overall)}</b>, which is {percent(overall)}%. A “no”
              counts as a reply too.
            </p>
            <p className="mt-2 max-w-prose text-muted">
              A percentage appears from {ENOUGH} applications. Even then a difference can be luck,
              and new applications may still get a reply.
            </p>
            <Section title="Where you found it" what="where you found it" comparison={source} />
            <Section title="Position" what="a position" comparison={position} />
            <Section
              title="Location"
              what="a location"
              comparison={location}
              hint="Towns count together by the part after the comma: “Perai, Penang” counts as Penang."
            />
          </>
        )}
      </PageBody>
    </>
  );
}

type SectionProps = { title: string; what: string; comparison: Comparison; hint?: string };

function Section({ title, what, comparison, hint }: SectionProps) {
  const { enough, tooFew, missing } = comparison;
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      {hint && <p className="max-w-prose text-muted">{hint}</p>}
      {enough.length > 0 && (
        <ul className="mt-2 divide-y-2 divide-line/30">
          {enough.map((group) => (
            <Rate key={group.name} group={group} />
          ))}
        </ul>
      )}
      {tooFew.length > 0 && (
        <details open={tooFew.length <= ENOUGH} className="mt-3">
          <summary className="min-h-11 cursor-pointer pt-2.5 text-lg font-bold">
            Not enough data yet ({tooFew.length})
          </summary>
          <ul>
            {tooFew.map((group) => (
              <li key={group.name} className="py-1.5 wrap-anywhere">
                {group.name} <span className="text-muted">{describeCount(group)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      {missing > 0 && (
        <p className="mt-2 max-w-prose text-muted">
          {missing} {missing === 1 ? "application does" : "applications do"} not say {what}. Use
          Edit on an application to fill it in.
        </p>
      )}
    </section>
  );
}

function Rate({ group }: { group: Group }) {
  const rate = percent(group);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)_4rem]">
      <div className="min-w-0">
        <p className="text-lg leading-tight font-bold wrap-anywhere">{group.name}</p>
        <p className="text-muted">{describeCount(group)}</p>
      </div>
      <p className="text-right text-2xl font-extrabold md:order-last">{rate}%</p>
      {/* The bar repeats the number, so screen readers skip it. */}
      <div
        aria-hidden="true"
        className="col-span-2 h-2 rounded-full bg-line/40 forced-color-adjust-none md:col-span-1"
      >
        <div className="h-2 rounded-full bg-action" style={{ width: `${rate}%` }} />
      </div>
    </li>
  );
}
