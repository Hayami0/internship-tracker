# Milestone 9: check before you send or accept

**Goal:** notice a weak application or a scam before it costs time or money, and
never miss the university's deadline.

## Parts

| Part | Files |
|---|---|
| Names and rules of the checks | `src/lib/checks.ts` (tested in `checks.test.ts`) |
| Boxes, payment question and warning | `src/app/(app)/applications/checks.tsx`, `check-actions.ts` |
| Countdown on the dashboard | `src/app/(app)/placement-deadline.tsx`, `src/lib/deadline.ts` |
| Database | columns `checks` and `placement_deadline`, no new table |

## Decisions

- "Before you apply" is on the saved internship. "Before you accept" appears on
  an application after a reply. The safety checks are on both, and ticks move
  along with "I applied".
- The checks never block a button. You decide, the site only reminds you.
- Payment is a question with three answers, not a box. An empty box could mean
  "I did not look" or "they asked", and these are very different.
- The site says it cannot prove that a company is safe.

## Facts to check again once a year

- 997 is the National Scam Response Centre, open 24 hours: malaysia.gov.my, "NSRC 997 hotline".
- SSM's free search page: www.ssm.com.my, "e-Search".
