# InternLine

An internship tracker. The repository and web address keep the older name.

A private website for tracking internship applications. People can register only
with an invite code from the owner, and each person sees only their own list.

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

## Invite someone

The owner opens the Profile page and chooses **Make a code**. The code works
once, for 7 days, on the `/register` page.

This needs three settings in Supabase, under Authentication: the **Before User
Created** hook set to `public.check_invite` (turn this on first), new sign-ups
allowed, and email confirmation off. Never turn the hook off while sign-ups are
allowed, because then anyone could register.

To make an account the owner, run this in the Supabase SQL Editor:

```sql
insert into private.owners select id from auth.users where email = 'you@example.com';
```

## The live website

- Address: https://internship-tracker-navy-pi.vercel.app
- Hosted by Vercel (free Hobby plan) in Singapore, near the database.
- Every push to `main` puts a new version online by itself, so run the checks
  above first. If a version is broken, Vercel's Deployments page can put the
  previous one back.
- Three settings live in Vercel, for Production only: the two values from
  `.env.example`, and `CRON_SECRET`, a long random password for the daily job.
- `vercel.json` plans the daily job. It lowers the chance that Supabase pauses
  the database, but does not guarantee it.
