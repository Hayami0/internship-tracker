import Link from "next/link";
import { closingText, openJobs, type ListedJob } from "@/lib/saved-jobs";

const SHOWN = 3;

// The next internships to apply for. Hidden while there are none.
export function ClosingSoon({ jobs, today }: { jobs: ListedJob[]; today: string }) {
  const open = openJobs(jobs, today);
  if (open.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 className="text-2xl font-extrabold">To apply</h2>
        <Link
          href="/applications/to-apply"
          className="inline-flex min-h-11 items-center pt-1 font-bold text-brand-text underline"
        >
          {open.length > SHOWN ? `See all ${open.length}` : "Open the list"}
        </Link>
      </div>
      <ul className="divide-y-2 divide-line/30">
        {open.slice(0, SHOWN).map((job) => {
          const { text, soon } = closingText(job.closes_on, today);
          return (
            <li key={job.id} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <p className="text-lg leading-tight font-bold wrap-anywhere">{job.company}</p>
                <p className="text-muted wrap-anywhere">{job.position}</p>
              </div>
              <p className={`max-w-36 flex-none text-right ${soon ? "font-bold" : "text-muted"}`}>
                {text}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
