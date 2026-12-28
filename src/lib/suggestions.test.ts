import { expect, test } from "vitest";
import { parseApplication } from "./applications";
import { COMPANIES, LOCATIONS, matching, POSITIONS } from "./suggestions";

test.each([
  ["company", COMPANIES],
  ["position", POSITIONS],
  ["location", LOCATIONS],
])("every %s in the list is different and can be saved", (field, ideas) => {
  expect(new Set(ideas.map((idea) => idea.toLowerCase())).size).toBe(ideas.length);
  const good = { company: "Acme", position: "Intern", date_applied: "2026-12-01" };
  for (const idea of ideas) {
    expect(idea).toBe(idea.trim());
    expect(parseApplication({ ...good, [field]: idea })).toMatchObject({ data: { [field]: idea } });
  }
});

test("the Penang areas come first", () => {
  expect(LOCATIONS.slice(0, 5).every((place) => place.endsWith(", Penang"))).toBe(true);
});

test("typing makes the list shorter", () => {
  expect(matching(COMPANIES, "gr")).toEqual(["Grab", "The Access Group"]);
  expect(matching(LOCATIONS, "PENANG")).toHaveLength(5);
  expect(matching(LOCATIONS, "penang, bukit")).toEqual(["Bukit Mertajam, Penang"]);
  expect(matching(POSITIONS, "zzz")).toEqual([]);
  expect(matching(POSITIONS, "  ")).toEqual(POSITIONS);
});
