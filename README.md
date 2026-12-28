# Internship tracker

A private website for tracking internship applications. One owner, no sign-up.

- Design and database: `docs/design.md`
- Build plans: `docs/plans/`

## Run it on your computer

1. Install Node.js 22 or newer.
2. Install the packages: `npm install`
3. Copy `.env.example` to `.env.local` and fill in the two values.
4. Start it: `npm run dev`, then open http://localhost:3000

## Check it

- `npm test` runs the tests
- `npm run lint` looks for common mistakes
- `npm run build` checks that it can go live

`supabase/tests/security.sql` tests the database rules. Paste it into the
Supabase SQL Editor. It undoes its own changes and must end with
"all security tests passed".
