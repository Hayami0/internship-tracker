# Milestone 3 plan: add, view, edit and delete applications

**Goal:** the owner can record an application in under a minute, correct it
later, and delete it only on purpose.

**Spec:** `docs/design.md`, sections 4 and 6.

## How data moves

form -> action on the server -> `parseApplication()` checks it -> database
checks it again -> the page shows what was saved.

## Tasks

1. `src/lib/applications.ts`: `parseApplication(form, now)` returns either clean
   `data` or one message per wrong field. Labels for statuses and work types.
   `src/lib/dates.ts`: `isRealDate()`, `formatDate()`, `localToday()`.
   Tests beside each file.
2. `actions.ts`: `createApplication`, `updateApplication`, `deleteApplication`.
   Each one checks the login itself, because actions can be called directly.
3. Pages: list, add, details, edit. One form component serves add and edit.
4. Delete asks for confirmation in a dialog.
5. Real browser test on laptop and phone, then remove the test data.

Search, filters, status changes from the list and the visible status history
are Milestone 4.

## Things likely to go wrong, each with a test

- After a mistake in one field, everything else typed must still be there.
- A link typed as `company.com/jobs` works; `javascript:` links are refused.
- 30 February and the year 0026 are refused.
- "Today" is the device's date, not the server's.
- Opening an application that was deleted shows "not found", not a crash.
