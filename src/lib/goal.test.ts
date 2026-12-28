import { expect, test } from "vitest";
import { parseGoal, thisWeek } from "./goal";

test("a week runs from Monday to Sunday", () => {
  const dates = ["2026-12-27", "2026-12-28", "2026-12-30", "2027-01-03", "2027-01-04"];
  // 28 December 2026 is a Monday and 3 January 2027 is a Sunday.
  expect(thisWeek(dates, "2026-12-28")).toEqual({ sent: 3, sunday: "2027-01-03" });
  expect(thisWeek(dates, "2027-01-03")).toEqual({ sent: 3, sunday: "2027-01-03" });
  expect(thisWeek(dates, "2026-12-27")).toEqual({ sent: 1, sunday: "2026-12-27" });
  expect(thisWeek([], "2023-12-31").sunday).toBe("2023-12-31");
});

test("a goal is a whole number from 1 to 50", () => {
  expect(parseGoal("4")).toBe(4);
  expect(parseGoal(" 50 ")).toBe(50);
  for (const bad of ["", "0", "51", "-1", "2.5", "1e1", "four", null, 4]) {
    expect(parseGoal(bad)).toBeNull();
  }
});
