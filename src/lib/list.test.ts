import { expect, test } from "vitest";
import { filterApplications, type Filters, type ListRow } from "./list";

const make = (company: string, date_applied: string, more: Partial<ListRow> = {}): ListRow => ({
  id: company,
  company,
  position: "Intern",
  location: null,
  date_applied,
  status: "no_response",
  ...more,
});
const rows = [
  make("beta", "2026-12-20", { position: "Backend Intern", location: "Cyberjaya" }),
  make("Alpha", "2026-12-10", { status: "declined" }),
  make("Gamma (KL)", "2026-12-01", { location: "Kuala Lumpur" }),
];
const names = (filters: Partial<Filters>) =>
  filterApplications(rows, { search: "", status: null, sort: "newest", ...filters }).map(
    (r) => r.company,
  );

test("searches company, position and location, ignoring capitals", () => {
  expect(names({ search: "ALPHA" })).toEqual(["Alpha"]);
  expect(names({ search: "backend" })).toEqual(["beta"]);
  expect(names({ search: "kuala" })).toEqual(["Gamma (KL)"]);
  expect(names({ search: " cyberjaya  intern " })).toEqual(["beta"]);
  expect(names({ search: "alpha kuala" })).toEqual([]);
});

test("symbols in a search are ordinary text", () => {
  expect(names({ search: "(kl)" })).toEqual(["Gamma (KL)"]);
  expect(names({ search: ".*" })).toEqual([]);
});

test("filters by status, together with search", () => {
  expect(names({ status: "declined" })).toEqual(["Alpha"]);
  expect(names({ status: "declined", search: "beta" })).toEqual([]);
});

test("sorts without changing the original list", () => {
  expect(names({ sort: "oldest" })).toEqual(["Gamma (KL)", "Alpha", "beta"]);
  expect(names({ sort: "company" })).toEqual(["Alpha", "beta", "Gamma (KL)"]);
  expect(names({})).toEqual(["beta", "Alpha", "Gamma (KL)"]);
});
