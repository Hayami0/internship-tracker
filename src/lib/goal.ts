import { addDays, daysBetween } from "./dates";

export const MAX_GOAL = 50;

export function parseGoal(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{1,2}$/.test(value.trim())) return null;
  const goal = Number(value);
  return goal >= 1 && goal <= MAX_GOAL ? goal : null;
}

// How many applications you sent this week. A week runs Monday to Sunday.
export function thisWeek(dates: string[], today: string) {
  // 2024-01-01 was a Monday, so the remainder says how far into the week we are.
  const daysIn = ((daysBetween("2024-01-01", today) % 7) + 7) % 7;
  const monday = addDays(today, -daysIn);
  const sunday = addDays(monday, 6);
  return { sent: dates.filter((d) => d >= monday && d <= sunday).length, sunday };
}
