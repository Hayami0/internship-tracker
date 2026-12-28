# InternLine

A private website for tracking internship applications: where you applied, who
replied, and who still owes you an answer. It is made for students looking for
an internship in Malaysia.

![The dashboard, with an upcoming interview, the reply numbers and the to-apply list](docs/images/dashboard.png)

All companies and numbers in these pictures are made up.

## What it does

- **Dashboard:** shows what needs attention first, with a line for each
  application that grows until the company replies.
- **To-apply list:** saves internships with their closing date. One click moves
  one to your applications.
- **Follow-ups:** offers an email text to copy and send yourself, at most twice
  and at least 7 days apart.
- **Checks:** reminds you what to look at before applying or accepting, and
  warns you if a company asks for money. It cannot prove that a company is safe.
- **What works for me:** compares reply rates by where you found the job,
  position and location. It shows a percentage only from 5 applications.
- **Interview notes:** what they asked, what you answered, what to improve.
- **Documents:** keeps your resume, cover letter, transcript and placement letter.
- **Backup:** downloads your lists as CSV files for Excel or Google Sheets.

It works on a phone, in light and dark, and with a keyboard.

| To-apply list | What works for me |
|---|---|
| ![Saved internships with closing dates](docs/images/to-apply.png) | ![Reply rates by source](docs/images/what-works.png) |

| Login page | On a phone, dark |
|---|---|
| ![Login page with eyes that follow the pointer](docs/images/login.png) | <img src="docs/images/phone-dark.png" alt="Dashboard on a phone in dark colours" width="240"> |

## How it is built

| Part | Technology |
|---|---|
| Website | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Login, database and files | Supabase (PostgreSQL) |
| Hosting | Vercel |
| Tests | Vitest, and SQL tests for the database rules |

```
Browser  ->  Next.js on Vercel  ->  Supabase
             checks the login       checks the login again and
                                    returns only your own rows
```

### Privacy and security

- Every page except login and registration needs a login. People can register
  only with an invite code, which works once, for 7 days.
- Row Level Security: the database itself checks who owns each row, so a mistake
  in the website does not show one person's list to another.
- The login cookie is hidden from scripts, and the browser runs only scripts
  that come from this site.
- Keys live in environment variables, never in the code.
- Whoever runs the Supabase project can still open the data there, as with most
  websites.

The design and the reasons behind it are in [docs/design.md](docs/design.md),
and the plan for each step is in [docs/plans](docs/plans).

## Run your own copy

You need Node.js 22 or newer and a free Supabase project.

1. Install the packages: `npm install`
2. In the Supabase SQL Editor, run every file in `supabase/migrations`, in the
   order of their names. This creates the tables and their rules.
3. In Supabase, open Authentication, then Users, and add a user for yourself.
4. Copy `.env.example` to `.env.local` and fill in the two Supabase values.
5. Start it with `npm run dev`, then open http://localhost:3000

### Inviting other people

First make your account the owner, in the Supabase SQL Editor:

```sql
insert into private.owners select id from auth.users where email = 'you@example.com';
```

Then change three settings in Supabase, under Authentication, in this order:

1. Set the **Before User Created** hook to `public.check_invite`.
2. Turn email confirmation off.
3. Allow new sign-ups.

Never turn the hook off while sign-ups are allowed, because then anyone could
register. The owner makes codes on the Profile page with **Make a code**.

### Check it

- `npm test` runs the tests
- `npm run lint` looks for common mistakes
- `npm run build` checks that it can go live

`supabase/tests/security.sql` tests the database rules. Paste it into the
Supabase SQL Editor. It undoes its own changes and must end with
"all security tests passed".

### Put it online

- On Vercel, add three settings for Production: the two values from
  `.env.example`, and `CRON_SECRET`, a long random password for the daily job.
- With Vercel connected to GitHub, every push to `main` goes online by itself, so
  run the checks first. If a version is broken, Vercel's Deployments page can put
  the previous one back.
- `vercel.json` plans the daily job. It lowers the chance that Supabase pauses a
  quiet free database, but does not guarantee it.

## About

A personal project by [Hayami0](https://github.com/Hayami0), built with the help
of [Claude Code](https://claude.com/claude-code).
