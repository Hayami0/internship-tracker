import type { ApplicationStatus } from "./database.types";
import type { Application } from "./applications";
import { addDays, dateOf, daysBetween } from "./dates";
import { followUpState, lastFollowUp, MAX_FOLLOW_UPS } from "./follow-up";

// The rules behind the dashboard. Nothing is stored: everything is worked out
// again from today's date, so it cannot become outdated.

export const QUIET_AFTER_DAYS = 14;
const MAX_PAST_DAYS = 180;
const MAX_FUTURE_DAYS = 60;

export type StatusChange = { status: ApplicationStatus; changed_at: string };

export type DashboardRow = Pick<
  Application,
  "id" | "company" | "position" | "date_applied" | "status" | "interview_date" | "follow_up_date"
> & {
  status_history: StatusChange[]; // oldest first
  follow_ups: { sent_on: string }[];
};

export type Line = {
  id: string;
  company: string;
  position: string;
  status: ApplicationStatus;
  start: string;
  end: string;
  interview: string | null; // only an interview that is still to come
  notes: string[];
  writeFollowUp: boolean; // needs attention because nobody replied
};

export type Dashboard = {
  title: string;
  total: number;
  counts: Record<ApplicationStatus, number>;
  responseRate: string;
  attention: Line[];
  others: Line[];
  axis: Axis;
};

export type Axis = { from: string; to: string; today: string; ticks: string[] };

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export function buildDashboard(rows: DashboardRow[], today: string, timeZone: string): Dashboard {
  const counts = { no_response: 0, got_response: 0, declined: 0, accepted: 0 };
  for (const row of rows) counts[row.status]++;
  const total = rows.length;

  // "order" sorts the list: interviews first, then follow-ups, then the quiet ones.
  const attention: { line: Line; order: [number, number]; headline: string }[] = [];
  const others: Line[] = [];

  for (const row of rows) {
    const line = toLine(row, today, timeZone);
    const reasons = findReasons(row, today);
    if (reasons.length === 0) {
      others.push(line);
    } else {
      const { order, headline } = reasons[0];
      const writeFollowUp =
        reasons.some((r) => r.order[0] > 0) && followUpState(row, today).step === "ready";
      const notes = reasons.map((r) => r.note);
      attention.push({ line: { ...line, notes, writeFollowUp }, order, headline });
    }
  }
  attention.sort((a, b) => a.order[0] - b.order[0] || a.order[1] - b.order[1]);
  others.sort((a, b) => (a.start < b.start ? 1 : a.start > b.start ? -1 : 0));

  const lines = [...attention.map((a) => a.line), ...others];
  return {
    title:
      attention[0]?.headline ??
      (total === 0
        ? "No applications yet"
        : `You are tracking ${total} ${total === 1 ? "application" : "applications"}`),
    total,
    counts,
    responseRate:
      total === 0 ? "-" : `${Math.round(((total - counts.no_response) / total) * 100)}%`,
    attention: attention.map((a) => a.line),
    others,
    axis: buildAxis(lines, today),
  };
}

type Reason = { note: string; headline: string; order: [number, number] };

// Why an application needs attention, most important reason first.
function findReasons(row: DashboardRow, today: string): Reason[] {
  if (row.status === "declined" || row.status === "accepted") return [];
  const reasons: Reason[] = [];

  if (row.interview_date && row.interview_date >= today) {
    const n = daysBetween(today, row.interview_date);
    const when = n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
    reasons.push({
      note: `Interview ${when}`,
      headline: `Interview with ${row.company} ${when}`,
      order: [0, n],
    });
  }
  // After a follow-up, your follow-up date is done and the wait starts again.
  const last = lastFollowUp(row);
  if (row.follow_up_date && row.follow_up_date <= today && !(last && last >= row.follow_up_date)) {
    const late = daysBetween(row.follow_up_date, today);
    reasons.push({
      note: late === 0 ? "Follow up today" : `Follow-up ${days(late)} late`,
      headline: `Time to follow up with ${row.company}`,
      order: [1, -late],
    });
  }
  const waiting = daysBetween(row.date_applied, today);
  if (row.status === "no_response" && last) {
    // After the second one this stays silent: it is time to move on.
    if (followUpState(row, today).step === "ready") {
      reasons.push({
        note: "Follow up once more",
        headline: `Follow up with ${row.company} once more`,
        order: [2, -waiting],
      });
    }
  } else if (row.status === "no_response" && waiting > QUIET_AFTER_DAYS) {
    reasons.push({
      note: `Quiet for ${days(waiting)}`,
      headline: `${row.company} has been quiet for ${days(waiting)}`,
      order: [2, -waiting],
    });
  }
  return reasons;
}

const ENDED: Record<Exclude<ApplicationStatus, "no_response">, string> = {
  got_response: "Replied",
  declined: "Declined",
  accepted: "Accepted",
};

function toLine(row: DashboardRow, today: string, timeZone: string): Line {
  const start = row.date_applied;
  let end = today;
  let note: string;
  let followUpNote: string | null = null;

  if (row.status === "no_response") {
    const waiting = daysBetween(start, today);
    note = waiting > 0 ? `Waiting ${days(waiting)}` : "Sent today";
    const last = lastFollowUp(row);
    if (row.follow_ups.length >= MAX_FOLLOW_UPS) {
      followUpNote = `No reply to ${MAX_FOLLOW_UPS} follow-ups`;
    } else if (last) {
      const ago = daysBetween(last, today);
      followUpNote = ago > 0 ? `Followed up ${days(ago)} ago` : "Followed up today";
    }
  } else {
    note = ENDED[row.status];
    // With only one history entry, the reply came before the application was
    // added here, so its date is unknown and must not be made up.
    const history = row.status_history;
    if (history.length > 1) {
      end = dateOf(history[history.length - 1].changed_at, timeZone);
      const took = daysBetween(start, end);
      note += took > 0 ? ` after ${days(took)}` : " the same day";
    } else {
      end = start;
    }
  }

  const active = row.status === "no_response" || row.status === "got_response";
  return {
    id: row.id,
    company: row.company,
    position: row.position,
    status: row.status,
    start,
    end: end < start ? start : end,
    interview:
      active && row.interview_date && row.interview_date >= today ? row.interview_date : null,
    notes: followUpNote ? [note, followUpNote] : [note],
    writeFollowUp: false,
  };
}

function buildAxis(lines: Line[], today: string): Axis {
  let from = addDays(today, -QUIET_AFTER_DAYS);
  let to = today;
  for (const { start, interview } of lines) {
    if (start < from) from = start;
    if (interview && interview > to) to = interview;
  }
  const earliest = addDays(today, -MAX_PAST_DAYS);
  const latest = addDays(today, MAX_FUTURE_DAYS);
  if (from < earliest) from = earliest;
  if (to > latest) to = latest;

  const span = daysBetween(from, to);
  const step = [7, 14, 30, 60].find((s) => s >= span / 4) ?? 90;
  const ticks: string[] = [];
  for (let day = addDays(today, -step); day > from; day = addDays(day, -step)) ticks.unshift(day);
  return { from, to, today, ticks };
}

// Where a date sits across the chart, from 0 (left) to 100 (right). The first
// and last 4% stay free so the circles are not cut off.
export function position(date: string, axis: Axis): number {
  const part = daysBetween(axis.from, date) / daysBetween(axis.from, axis.to);
  return Math.round((4 + 92 * Math.min(1, Math.max(0, part))) * 100) / 100;
}
