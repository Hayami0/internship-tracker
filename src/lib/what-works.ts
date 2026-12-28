import type { Application } from "./applications";

// Compares how often companies reply, by where you found the job, position and
// place. A reply is every status except No Response, as on the dashboard.

export const ENOUGH = 5;

export type ReplyRow = Pick<Application, "status" | "source" | "position" | "location">;
export type Group = { name: string; replies: number; total: number };
export type Comparison = {
  enough: Group[]; // best rate first
  tooFew: Group[]; // most applications first
  missing: number; // applications where this was left empty
};

const isReply = (row: ReplyRow) => row.status !== "no_response";
export const percent = ({ replies, total }: Pick<Group, "replies" | "total">) =>
  Math.round((replies / total) * 100);

export function describeCount({ replies, total }: Pick<Group, "replies" | "total">): string {
  return `${replies} ${replies === 1 ? "reply" : "replies"} from ${total} ${total === 1 ? "application" : "applications"}`;
}

const OTHER_NAMES = new Map([
  ["pulau pinang", "Penang"],
  ["kl", "Kuala Lumpur"],
]);

// "Bayan Lepas, Penang" and "Perai, Penang" both count as Penang. Single towns
// would almost never reach enough applications to compare.
export function area(location: string | null): string | null {
  const parts = (location ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length > 1 && parts.at(-1)?.toLowerCase() === "malaysia") parts.pop();
  const last = parts.at(-1);
  return last ? (OTHER_NAMES.get(last.toLowerCase()) ?? last) : null;
}

export function compare(rows: ReplyRow[], pick: (row: ReplyRow) => string | null): Comparison {
  const groups = new Map<string, Group>();
  let missing = 0;
  for (const row of rows) {
    const name = pick(row)?.trim().replace(/\s+/g, " ");
    if (!name) {
      missing++;
      continue;
    }
    // "LinkedIn" and "linkedin" are the same place. The first spelling is shown.
    const key = name.toLowerCase();
    const group = groups.get(key) ?? { name, replies: 0, total: 0 };
    group.total++;
    if (isReply(row)) group.replies++;
    groups.set(key, group);
  }

  const all = [...groups.values()];
  const byName = (a: Group, b: Group) => a.name.localeCompare(b.name, "en");
  return {
    enough: all
      .filter((g) => g.total >= ENOUGH)
      .sort((a, b) => b.replies / b.total - a.replies / a.total || b.total - a.total || byName(a, b)),
    tooFew: all.filter((g) => g.total < ENOUGH).sort((a, b) => b.total - a.total || byName(a, b)),
    missing,
  };
}

export function whatWorks(rows: ReplyRow[]) {
  return {
    overall: { replies: rows.filter(isReply).length, total: rows.length },
    source: compare(rows, (row) => row.source),
    position: compare(rows, (row) => row.position),
    location: compare(rows, (row) => area(row.location)),
  };
}
