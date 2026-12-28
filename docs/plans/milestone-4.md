# Milestone 4 plan: dashboard, search, filters, status history

**Goal:** within 5 seconds of opening the site, know who is quiet, what is
coming up, and what to do next.

**Spec:** `docs/design.md`, sections 5 and 6.

## Tasks

1. `src/lib/dashboard.ts`: turns applications plus today's date into the counts,
   response rate, headline, "Needs attention" list and line positions. No
   database and no drawing, so every rule has a test.
2. `src/lib/use-clock.ts`: today's date and time zone on this device.
3. Dashboard page: counts, then one line per application.
4. `src/lib/list.ts` and the applications list: search, status filter, sorting.
   Choices are kept in the page address, so Back and links work.
5. Change a status from the list or the details page.
6. Details page: status history.
7. Real browser test on laptop and phone, then remove the test data.

## Decisions

- A line ends on the day the status last changed here. If an application was
  added with a reply already in it, the reply date is unknown, so no number of
  days is claimed.
- Long histories: the chart shows at most the last 180 days and next 60 days.
- Changing a status needs two taps, so a slip does not add false history.

## Things likely to go wrong, each with a test

- 14 days is not yet "quiet"; 15 days is.
- Between midnight and 8 am in Malaysia the server is still on yesterday.
- Declined or accepted applications never ask for attention.
- No applications: the response rate is "-", not 0% and not an error.
- A filter in the address that does not exist is ignored.
