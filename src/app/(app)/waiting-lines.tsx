import Link from "next/link";
import { STATUS_COLOURS, StatusIcon } from "@/components/status-badge";
import { STATUS_LABELS } from "@/lib/applications";
import { position, type Axis, type Line } from "@/lib/dashboard";
import { formatDate } from "@/lib/dates";

type Props = { lines: Line[]; axis: Axis; important?: boolean };

// The chart: one line per application on a shared scale of dates. The words
// beside each line say the same thing, so the drawing is hidden from screen
// readers.
export function WaitingLines({ lines, axis, important = false }: Props) {
  const today = position(axis.today, axis);
  const shortDate = (value: string) => formatDate(value).replace(/ \d{4}$/, "");

  return (
    <div className="mt-3">
      <div aria-hidden="true" className="relative h-6 text-sm text-muted md:mx-[234px]">
        {axis.ticks.map((tick) => {
          const x = position(tick, axis);
          // Too close to the edge to fit.
          return x < 8 ? null : (
            <span key={tick} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${x}%` }}>
              {shortDate(tick)}
            </span>
          );
        })}
        <span
          className={`absolute font-bold whitespace-nowrap text-ink ${today > 92 ? "-translate-x-3/4" : "-translate-x-1/2"}`}
          style={{ left: `${today}%` }}
        >
          Today
        </span>
      </div>
      <ul>
        {lines.map((line) => (
          <li
            key={line.id}
            className="relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 rounded-lg py-2.5 hover:bg-line/15 md:grid-cols-[210px_minmax(0,1fr)_210px] md:gap-x-6 md:py-0"
          >
            <div className="min-w-0 md:self-center md:py-2">
              <Link
                href={`/applications/${line.id}`}
                className="line-clamp-2 text-lg leading-tight font-bold wrap-anywhere after:absolute after:inset-0"
              >
                {line.company}
              </Link>
              <p className="truncate text-muted">{line.position}</p>
            </div>
            <div
              className={`max-w-44 text-right md:order-last md:max-w-none md:self-center md:py-2 md:text-left ${important ? "font-bold" : "text-muted"}`}
            >
              <span className="sr-only">
                {STATUS_LABELS[line.status]}. Applied {formatDate(line.start)}.{" "}
              </span>
              {line.notes.map((note) => (
                <p key={note}>{note}</p>
              ))}
              {line.writeFollowUp && (
                // "relative" puts it above the link that covers the whole row.
                <Link
                  href={`/applications/${line.id}?write#follow-up`}
                  aria-label={`Write follow-up to ${line.company}`}
                  className="relative inline-flex min-h-11 items-center pt-1 text-brand-text underline"
                >
                  Write follow-up
                </Link>
              )}
            </div>
            <Track line={line} axis={axis} today={today} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Track({ line, axis, today }: { line: Line; axis: Axis; today: number }) {
  const start = position(line.start, axis);
  const end = position(line.end, axis);
  const interview = line.interview && position(line.interview, axis);
  const colour = STATUS_COLOURS[line.status];

  return (
    <div aria-hidden="true" className="relative col-span-2 min-h-8 md:col-span-1">
      <span className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${today}%` }} />
      <div className="absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 forced-color-adjust-none motion-safe:animate-draw">
        <span
          className={`absolute top-[11px] h-2.5 ${colour}`}
          style={{ left: `${start}%`, width: `${end - start}%` }}
        />
        {/* A small post marks the day you applied, unless that is off the chart. */}
        {line.start >= axis.from && (
          <span
            className={`absolute top-1.5 h-5 w-2.5 -translate-x-1/2 ${colour}`}
            style={{ left: `${start}%` }}
          />
        )}
        {interview && (
          <>
            <span
              className={`absolute top-[11px] h-2.5 mask-[repeating-linear-gradient(90deg,#000_0_8px,transparent_8px_14px)] ${colour}`}
              style={{ left: `${end}%`, width: `${interview - end}%` }}
            />
            <span
              className={`absolute top-1 size-6 -translate-x-1/2 rounded-full p-[5px] ${colour}`}
              style={{ left: `${interview}%` }}
            >
              <span className="block size-full rounded-full bg-paper" />
            </span>
          </>
        )}
        <span className="absolute top-1 -translate-x-1/2" style={{ left: `${end}%` }}>
          <StatusIcon status={line.status} />
        </span>
      </div>
    </div>
  );
}
