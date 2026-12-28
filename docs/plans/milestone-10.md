# Milestone 10: what works for me

**Goal:** see where replies come from, and learn from each interview.

## Parts

| Part | Files |
|---|---|
| Counting and comparing | `src/lib/what-works.ts` (tested in `what-works.test.ts`) |
| The page | `src/app/(app)/what-works/page.tsx` |
| Interview notes | `src/lib/interview-notes.ts`, `src/app/(app)/applications/[id]/interviews/`, `interview-notes.tsx` |
| Ideas for "Where you found it" | `SOURCES` in `src/lib/suggestions.ts` |
| Database | table `interview_notes` |

## Decisions

- A reply is every status except No Response, as on the dashboard. A "no" is a
  reply: somebody read the application.
- Under 5 applications there is no percentage. "1 of 1 = 100%" looks great and
  says nothing.
- The page never says "best". Even 5 or 10 applications can differ by luck.
- Towns count together by state, the part after the last comma.
- Capital letters and extra spaces do not matter, but "Software Intern" and
  "Software Engineering Intern" stay apart. The site does not guess.
- Interview notes appear once there is a reply or an interview date.
