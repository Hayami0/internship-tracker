# InternLine (internship tracker): design

Status: approved. Chosen look: design 2, Waiting line.

## 1. What we are building and why

A private website for one student. It records every internship application and
shows, within 5 seconds of opening, where they applied, who replied, and who
needs a follow-up.

**Not building:** open sign-up, automatic email reading, AI features, job
scraping, payments.

**It would be a failure if** another person could read the data, if adding an
application felt slow, or if it cost money.

## 2. How the parts fit together

```
 You (phone or laptop)
        |
        |  1. open the site, log in
        v
 Next.js website, hosted on Vercel      <- draws the pages, checks you are logged in
        |
        |  2. asks for your applications, sending proof of login
        v
 Supabase                               <- checks the login proof
        |
        |  3. Row Level Security: "is this row yours?"
        v
 PostgreSQL database                    <- returns only your rows
```

There are two separate locks: the website refuses visitors who are not logged
in, and the database refuses them again. If one has a bug, the other still
protects the data.

## 3. Approaches considered

| Approach | Good | Bad |
|---|---|---|
| **Next.js + Supabase + Vercel (chosen)** | Works on phone and laptop, real login, free, widely used technology | Supabase pauses quiet free projects |
| Data saved only in the browser | Simplest, no accounts | Lost if the browser is cleared, does not sync to the phone |
| Google Sheets as the database | Easy to look at | Weak privacy rules, slow, teaches little about databases |

## 4. Database design

A **table** is like one spreadsheet tab. We need six.

### `applications`: one row per internship

| Column | Type | Required | Meaning |
|---|---|---|---|
| `id` | uuid | auto | Unique ID for the row (primary key) |
| `user_id` | uuid | auto | Who owns it. The security rule uses this |
| `company` | text, 1-120 characters | yes | Company name |
| `position` | text, 1-120 characters | yes | Role applied for |
| `date_applied` | date | yes | Date you applied |
| `status` | one of 4 values | yes | Starts as `no_response` |
| `location` | text | no | City or office |
| `work_type` | `on_site`, `hybrid`, `remote` | no | How you would work |
| `allowance` | text | no | Text, so "RM1,200/month" or "unpaid" both work |
| `source` | text | no | Where you found it |
| `job_link` | text, must start with http:// or https:// | no | Job advert |
| `contact_name`, `contact_email` | text | no | Person to follow up with |
| `interview_date` | date | no | Next interview |
| `follow_up_date` | date | no | When to chase them |
| `notes` | text | no | Anything else |
| `created_at`, `updated_at` | timestamp | auto | Record keeping |

Status values: `no_response`, `got_response`, `declined`, `accepted`.

### `status_history`: one row per status change

| Column | Type | Meaning |
|---|---|---|
| `id` | uuid | Unique ID |
| `application_id` | uuid | Which application (foreign key) |
| `user_id` | uuid | Owner |
| `status` | one of the 4 values | The new status |
| `changed_at` | timestamp | When it changed |

One application has many history rows: a **one-to-many relationship**. The
database writes history itself, using a **trigger** (a small rule that runs
automatically when a row changes), so the website cannot forget. Deleting an
application also deletes its history.

### `follow_ups` and `settings` (Milestone 7)

- `follow_ups`: `id`, `application_id`, `user_id`, `sent_on`, `created_at`. One
  row per follow-up you sent. A trigger refuses a third one, one within 7 days
  of the last, and one for somebody else's application.
- `settings`: `user_id`, `weekly_goal` (1 to 50), `placement_deadline` (added in
  Milestone 9). One row per person.

### `saved_jobs` (Milestone 8)

Internships you have not applied for yet: `id`, `user_id`, `company`,
`position`, `job_link`, `closes_on`, `created_at`. A separate table on purpose,
so they cannot end up in the response rate. The database function
`apply_to_saved_job` moves one into `applications` in a single step.

### `checks` on `applications` and `saved_jobs` (Milestone 9)

A list with the names of the ticked boxes, such as `{ssm,phone}`. The database
accepts only the ten known names, and never `no_payment` together with
`payment_asked`. The names are explained in `src/lib/checks.ts`.

### `interview_notes` (Milestone 10)

`id`, `application_id`, `user_id`, `held_on`, `questions`, `answers`, `improve`,
`created_at`. One row per interview, and at least one of the three texts must be
filled in. Deleted together with the application.

### Security rules

- Row Level Security is on for every table.
- `applications`: a logged-in user can view, add, edit and delete rows only
  where `user_id` is their own ID.
- `status_history`: the owner can only read it. Only the trigger writes.
- `saved_jobs`: view, add, edit and delete your own.
- `interview_notes`: view, add, edit and delete your own, and only on your own
  applications.
- `follow_ups`: view, add and delete your own. `settings`: view, add and edit
  your own.
- Visitors who are not logged in get no access to any table.
- Registering needs an invite code from the owner (added after launch). The
  database checks the code before it makes an account, so skipping the website
  does not help. Codes are stored as a hash, work once, and last 7 days.
- Only people listed in `private.owners` can make codes. The website asks the
  database (`is_owner`, `create_invite`, `list_invites`), and these three check
  the owner themselves. Supabase's security advisor points at them for running
  with extra rights. That is on purpose: the tables behind them stay closed.
- Documents (added after launch) are in the private storage bucket `documents`,
  as `<user id>/<kind>`: one resume, cover letter, transcript and placement
  letter each. A person can only reach files under their own ID. Files are at
  most 4 MB, checked by their first bytes, and always sent as a download.
- The person who owns the Supabase project can read everyone's rows and files.

## 5. Rules for the numbers

- **Response rate** = applications whose status is not No Response, divided by
  all applications. With no applications it shows "-", not 0%.
- **Needs attention** shows an application when any of these is true:
  - it is No Response, was sent more than 14 days ago, and has no follow-up
  - it is No Response and its first follow-up was 7 or more days ago
  - its follow-up date is today or earlier, no follow-up was sent since, and it is
    not Declined or Accepted
  - its interview date is today or later, and it is not Declined or Accepted
- **What works for me** uses the same meaning of a reply. It shows a percentage
  only from 5 applications, always with the number of applications beside it.
- These are calculated each time, not stored, so they cannot become outdated.
- "Today" is the date on the device being used.
- On the dashboard, a line ends on the day the status last changed here. If an
  application was added after the reply came, the reply date is unknown and no
  number of days is shown.
- The dashboard chart shows at most the last 180 days and the next 60 days.

## 6. Pages

| Page | Address | Purpose |
|---|---|---|
| Login | `/login` | Visitors can see only this page and Register. Both have the watching eyes and the mini game |
| Register | `/register` | New account, needs an invite code |
| Dashboard | `/` | Counts, response rate, needs attention |
| Applications | `/applications` | Search, filter, sort, quick status change |
| To apply | `/applications/to-apply` | Saved for later, closing soonest first. Has its own add and edit page |
| Add | `/applications/new` | Form; only 3 things to fill in, status is preset |
| Details | `/applications/[id]` | Everything, status history, delete |
| Edit | `/applications/[id]/edit` | Same form, filled in |
| Interview notes | `/applications/[id]/interviews/new` | Questions, answers, what to improve. Editing is at `/interviews/[noteId]` |
| What works | `/what-works` | Reply rates by source, position and location |
| Profile | `/profile` | Documents, and invite codes for the owner |
| CSV export | `/export` | Downloads the backup, login required |
| CSV export | `/export/to-apply` | The same for the to-apply list |
| Daily job | `/api/keep-alive` | Called by Vercel once a day |

## 7. Risks

| Risk | What we do |
|---|---|
| Supabase pauses after a quiet week | A daily job makes a few small queries. This lowers the risk but is **not guaranteed**. A paused project can be resumed for up to 1 year |
| Data loss: do not rely on automatic backups on the free plan | CSV export button |
| Someone calls the daily job address | It needs a secret password, and returns no personal data |
| Someone copies the login cookie from your unlocked device | A copy can keep working for up to about an hour after you log out, because login proofs last that long. Lock your devices |
| A company name starting with `=` could run as a formula when the CSV is opened in Excel | The export makes such text harmless |

## 8. Milestones

1. **Design (this document) and visual direction**
2. Project setup, database, security rules, login
3. Add, view, edit, delete
4. Dashboard, search, filters, status history
5. Visual polish, phone layout, dark mode
6. CSV export, daily job, security review, going live

A detailed step-by-step build plan is written after this design is approved.
