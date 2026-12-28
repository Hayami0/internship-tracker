import { expect, test } from "vitest";
import { area, compare, describeCount, percent, whatWorks, type ReplyRow } from "./what-works";

const row = (change: Partial<ReplyRow> = {}): ReplyRow => ({
  status: "no_response",
  source: null,
  position: "Intern",
  location: null,
  ...change,
});
const many = (n: number, change: Partial<ReplyRow>) => Array.from({ length: n }, () => row(change));
const bySource = (rows: ReplyRow[]) => compare(rows, (r) => r.source);

test("a rate needs 5 applications", () => {
  const four = bySource(many(4, { source: "LinkedIn", status: "got_response" }));
  expect(four.enough).toEqual([]);
  expect(four.tooFew).toEqual([{ name: "LinkedIn", replies: 4, total: 4 }]);
  const five = bySource(many(5, { source: "LinkedIn", status: "got_response" }));
  expect(five.enough).toEqual([{ name: "LinkedIn", replies: 5, total: 5 }]);
  expect(five.tooFew).toEqual([]);
});

test("declined and accepted are replies too", () => {
  const rows = [
    row({ source: "A", status: "declined" }),
    row({ source: "A", status: "accepted" }),
    row({ source: "A", status: "got_response" }),
    ...many(2, { source: "A" }),
  ];
  expect(bySource(rows).enough).toEqual([{ name: "A", replies: 3, total: 5 }]);
});

test("best rate first, and more applications first when equal", () => {
  const rows = [
    ...many(5, { source: "Never" }),
    ...many(4, { source: "Half" }), ...many(4, { source: "Half", status: "declined" }),
    ...many(3, { source: "Also half" }), ...many(3, { source: "Also half", status: "declined" }),
    ...many(5, { source: "Always", status: "accepted" }),
  ];
  expect(bySource(rows).enough.map((g) => g.name)).toEqual(["Always", "Half", "Also half", "Never"]);
});

test("capital letters and spaces make no difference, empty ones are counted apart", () => {
  const rows = [row({ source: "LinkedIn" }), row({ source: " linkedin " }), row({ source: "Job  Street" }), row({ source: "Job Street" }), row()];
  expect(bySource(rows)).toMatchObject({
    tooFew: [{ name: "Job Street", total: 2 }, { name: "LinkedIn", total: 2 }],
    missing: 1,
  });
});

test.each([
  ["Bayan Lepas, Penang", "Penang"],
  ["Perai, Pulau Pinang, Malaysia", "Penang"],
  ["Kuala Lumpur", "Kuala Lumpur"],
  ["KL", "Kuala Lumpur"],
  ["Malaysia", "Malaysia"],
  ["Perai,", "Perai"],
  [" , ", null],
  [null, null],
])("%j is compared as %j", (location, name) => {
  expect(area(location)).toBe(name);
});

test("a name such as constructor is only a name", () => {
  expect(area("constructor")).toBe("constructor");
  expect(bySource([row({ source: "__proto__" })]).tooFew[0].name).toBe("__proto__");
});

test("numbers in words", () => {
  expect(whatWorks([]).overall).toEqual({ replies: 0, total: 0 });
  expect(describeCount({ replies: 1, total: 1 })).toBe("1 reply from 1 application");
  expect(describeCount({ replies: 0, total: 6 })).toBe("0 replies from 6 applications");
  expect(percent({ replies: 1, total: 6 })).toBe(17);
});
