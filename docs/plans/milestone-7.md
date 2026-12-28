# Milestone 7: follow up and keep going

**Goal:** a quiet application leads to one clear action, and applying becomes a
weekly habit.

## Parts

| Part | Files |
|---|---|
| When to follow up, and the email text | `src/lib/follow-up.ts` (tested in `follow-up.test.ts`) |
| Follow-up section | `src/app/(app)/applications/[id]/follow-up.tsx`, `applications/actions.ts` |
| "Write follow-up" on the dashboard | `src/lib/dashboard.ts`, `waiting-lines.tsx` |
| Weekly goal | `src/lib/goal.ts`, `weekly-goal.tsx`, `src/app/(app)/actions.ts` |
| Backup | new last column "Follow-ups sent" in `src/lib/csv.ts` |
| Database | tables `follow_ups` and `settings` |

## Decisions

- The website never sends email. It writes a text that you edit, copy and send
  yourself. "I sent it" saves only the date. The text and your name are not saved.
- At most 2 follow-ups, 7 or more days apart. The website shows this, and a
  database trigger enforces it, so two open tabs cannot get around it.
- The first follow-up is possible 7 days after applying. An earlier follow-up
  date that you picked yourself also counts.
- After a follow-up the dashboard leaves the application alone for 7 days. After
  two without a reply it stops asking.
- A week runs from Monday to Sunday and counts the date you applied.
