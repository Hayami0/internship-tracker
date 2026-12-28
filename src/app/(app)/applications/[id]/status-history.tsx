"use client";

import { StatusBadge } from "@/components/status-badge";
import type { StatusChange } from "@/lib/dashboard";
import { useClock } from "@/lib/use-clock";

type Props = { changes: (StatusChange & { id: string })[]; serverToday: string };

export function StatusHistory({ changes, serverToday }: Props) {
  const { timeZone } = useClock(serverToday);
  const when = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone,
  });

  return (
    <section className="mt-10">
      <h2 className="text-xl font-extrabold">Status history</h2>
      <ol className="mt-4">
        {changes.map((change, i) => (
          <li key={change.id} className="relative pb-6 last:pb-0">
            {i < changes.length - 1 && (
              <span aria-hidden="true" className="absolute top-3 bottom-[-0.75rem] left-[10px] w-1 bg-line" />
            )}
            <div className="relative">
              <StatusBadge status={change.status} />
              <p className="pl-8 text-muted">
                <time dateTime={change.changed_at}>{when.format(new Date(change.changed_at))}</time>
                {i === 0 && ", when you added it here"}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
