import { expect, test } from "vitest";
import { addDays, dateOf, daysBetween, formatDate, isRealDate, localToday } from "./dates";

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

test("counts days across months, years and leap days", () => {
  expect(daysBetween("2026-12-28", "2026-12-28")).toBe(0);
  expect(daysBetween("2026-12-28", "2027-01-02")).toBe(5);
  expect(daysBetween("2027-01-02", "2026-12-28")).toBe(-5);
  expect(daysBetween("2028-02-28", "2028-03-01")).toBe(2);
  expect(addDays("2026-12-28", 5)).toBe("2027-01-02");
  expect(addDays("2027-01-02", -5)).toBe("2026-12-28");
});

test("the same moment can be a different date in another country", () => {
  expect(dateOf("2026-12-28T17:00:00Z", "UTC")).toBe("2026-12-28");
  expect(dateOf("2026-12-28T17:00:00Z", "Asia/Kuala_Lumpur")).toBe("2026-12-29");
});
