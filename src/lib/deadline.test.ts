import { expect, test } from "vitest";
import { countdown } from "./deadline";

test.each([
  ["2027-02-08", "42 days left"],
  ["2026-12-29", "1 day left"],
  ["2026-12-28", "Today is the last day"],
  ["2026-12-27", "Passed 1 day ago"],
  ["2026-12-18", "Passed 10 days ago"],
])("%s: %s", (deadline, text) => {
  expect(countdown(deadline, "2026-12-28")).toBe(text);
});
