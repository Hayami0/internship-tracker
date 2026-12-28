import { daysBetween } from "./dates";

// How long until the day your university needs your placement.
export function countdown(deadline: string, today: string): string {
  const left = daysBetween(today, deadline);
  if (left === 0) return "Today is the last day";
  const days = Math.abs(left) === 1 ? "1 day" : `${Math.abs(left)} days`;
  return left > 0 ? `${days} left` : `Passed ${days} ago`;
}
