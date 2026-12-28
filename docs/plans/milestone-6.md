# Milestone 6: export, daily job, security review, going live

**Goal:** the owner can download a backup, the database stays awake more often,
and the site is safe to put on the internet.

## Parts

| Part | Files |
|---|---|
| Backup as CSV | `src/lib/csv.ts`, `src/app/export/route.ts`, link in `application-list.tsx` |
| Daily job | `src/app/api/keep-alive/route.ts`, `src/lib/secret.ts`, `vercel.json`, new database function `keep_alive()` |
| Safer login cookie | `src/lib/supabase/cookies.ts`, used by `server.ts` and `proxy.ts` |
| Only our own scripts may run | `src/lib/csp.ts`, `src/lib/supabase/proxy.ts` |

## Decisions

- The export holds **every** application, not only the filtered ones, plus the
  status history. It is read in pages of 500, because Supabase returns at most
  1,000 rows at once and a backup must never miss rows silently.
- Text that starts with `=`, `+`, `-` or `@` gets a `'` in front, so Excel shows
  it as text and never runs it as a formula.
- The daily job uses the public key only. It calls `keep_alive()`, which returns
  the time and touches no table. The job address needs `CRON_SECRET`.
- `CRON_SECRET` lives only in Vercel's settings, never in code or on GitHub.
- The job lowers the chance of Supabase pausing. It does not guarantee it.

## Going live (only after the owner says yes)

1. Create a Vercel project on the free Hobby plan from the private repository.
2. Add three settings for Production only: the two Supabase values and `CRON_SECRET`.
3. Put it online, then repeat the security and feature tests on the real address.
