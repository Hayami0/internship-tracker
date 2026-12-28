// Dates are kept as text like "2026-12-28", with no time. Turning them into
// moments in time can move them by a day in some time zones.

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isRealDate(value: string): boolean {
  const match = DATE.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  if (year < 2000 || year > 2100) return false;
  // JavaScript turns 30 February into 1 or 2 March, so compare afterwards.
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// "2026-12-01" -> "1 Dec 2026"
export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

// Today's date on the device this runs on.
export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const DAY = 24 * 60 * 60 * 1000;
const toTime = (value: string) => Date.parse(`${value}T00:00:00Z`);

// Whole days from one date to another. Negative if "to" is earlier.
export function daysBetween(from: string, to: string): number {
  return Math.round((toTime(to) - toTime(from)) / DAY);
}

export function addDays(value: string, days: number): string {
  return new Date(toTime(value) + days * DAY).toISOString().slice(0, 10);
}

// The calendar date of a moment in time, in the given time zone.
// The Swedish format happens to be exactly "2026-12-28".
export function dateOf(moment: string, timeZone: string): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone }).format(new Date(moment));
}
