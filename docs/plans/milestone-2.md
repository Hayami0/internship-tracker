# Milestone 2 plan: setup, database, security, login

**Goal:** a website where only the owner can log in, connected to a database
that refuses everyone else.

**Spec:** `docs/design.md`. **Chosen design:** 2, Waiting line.

**Tools:** Next.js 16, TypeScript, Tailwind CSS 4, Supabase, Vitest (tests).

## Rules for every task

- Secrets stay in `.env.local`, which Git ignores.
- Every page except `/login` needs a login, checked in `src/proxy.ts` and again
  in the page itself.
- Security must not depend on the website: the database enforces it too.

## Tasks

1. **Database.** `supabase/migrations/*_create_applications.sql` creates both
   tables, the history trigger and the security rules.
   Test: `supabase/tests/security.sql` acts as the owner, a stranger and a
   logged-out visitor. It undoes everything it did at the end.
2. **Supabase connection.** `src/lib/supabase/server.ts` (used by pages) and
   `src/lib/supabase/proxy.ts` (runs before each page, keeps you logged in).
3. **Login gate.** `src/proxy.ts` sends visitors to `/login`.
   `isPublicPath()` in `src/lib/routes.ts` decides what is public.
   Test: `src/lib/routes.test.ts`.
4. **Login and logout.** `src/app/login/` and `src/app/(app)/`.
   Test: `src/lib/login.test.ts` for input checks and error messages.
5. **Check in a real browser:** wrong password, right password, log out,
   opening `/` while logged out, phone size, dark mode.

## Things likely to go wrong, each with a test

- A path that only looks like `/login` (`/login/../`, `/login-x`) must not be public.
- A stranger with an account must see no rows and must not be able to add rows
  in the owner's name.
- Moving an application to another owner must fail.
- Saving without changing the status must not add a history row.
- Supabase being paused must show a clear message, not "wrong password".
