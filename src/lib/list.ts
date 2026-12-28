import type { ApplicationStatus } from "./database.types";
import type { Application } from "./applications";

export type ListRow = Pick<
  Application,
  "id" | "company" | "position" | "location" | "date_applied" | "status"
>;

export const SORTS = {
  newest: "Newest first",
  oldest: "Oldest first",
  company: "Company A to Z",
} as const;

export type Sort = keyof typeof SORTS;
export type Filters = { search: string; status: ApplicationStatus | null; sort: Sort };

// "rows" must arrive newest first, which is how the database sends them.
export function filterApplications(rows: ListRow[], { search, status, sort }: Filters): ListRow[] {
  // Every word must appear somewhere, in any order.
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = rows.filter((row) => {
    if (status && row.status !== status) return false;
    const text = `${row.company} ${row.position} ${row.location ?? ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  if (sort === "oldest") found.reverse();
  if (sort === "company") {
    found.sort((a, b) =>
      a.company.localeCompare(b.company, "en", { sensitivity: "base", numeric: true }),
    );
  }
  return found;
}
