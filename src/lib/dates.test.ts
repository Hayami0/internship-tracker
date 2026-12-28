import { expect, test } from "vitest";
import { formatDate, isRealDate, localToday } from "./dates";

test.each(["2026-12-28", "2028-02-29"])("%s is a real date", (value) => {
  expect(isRealDate(value)).toBe(true);
});

test.each(["", "28/12/2026", "2026-02-30", "2026-13-01", "0026-12-28", "2027-02-29", "2026-1-1"])(
  "%s is not a real date",
  (value) => {
    expect(isRealDate(value)).toBe(false);
  },
);

test("shows a date in a readable way", () => {
  expect(formatDate("2026-12-01")).toBe("1 Dec 2026");
});

test("today comes from the device's own calendar", () => {
  expect(localToday(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  expect(localToday(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
});
