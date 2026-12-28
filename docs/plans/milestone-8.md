# Milestone 8: internships to apply for

**Goal:** no closing date is missed, and saving an internship takes seconds.

## Parts

| Part | Files |
|---|---|
| Rules: checking, sorting, "Closes in 3 days" | `src/lib/saved-jobs.ts` (tested in `saved-jobs.test.ts`) |
| The list, add and edit pages | `src/app/(app)/applications/to-apply/` |
| Switch between "Applied" and "To apply" | `src/app/(app)/applications/tabs.tsx` |
| "To apply" on the dashboard | `src/app/(app)/closing-soon.tsx` |
| Backup | `src/app/export/to-apply/route.ts`, `src/lib/csv.ts` |
| Database | table `saved_jobs`, function `apply_to_saved_job` |

The form fields and the frame around a form moved out of `application-form.tsx`
into `src/components/fields.tsx` and `entry-form.tsx`, so that both forms use
the same code.

## Decisions

- A separate table, not a new status. A saved internship is not an application,
  so it can never count in the response rate or the weekly goal.
- "I applied" uses today's date on your device. Change it with Edit if you
  applied earlier.
- Removing the saved job and adding the application happen in one database step
  (a transaction). If one fails, neither happens. A double click adds only one.
- Order: closing soonest, then no date, then already closed. The dashboard shows
  the first three that are still open.
