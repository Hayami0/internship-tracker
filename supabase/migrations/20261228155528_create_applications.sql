-- Internship tracker: tables, automatic history, and security rules.
-- See docs/design.md for what each column means.

-- 1. Fixed lists of allowed values -------------------------------------------

create type public.application_status as enum
  ('no_response', 'got_response', 'declined', 'accepted');

create type public.work_type as enum ('on_site', 'hybrid', 'remote');

-- 2. Tables -------------------------------------------------------------------

create table public.applications (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  company        text not null check (char_length(btrim(company)) between 1 and 120),
  position       text not null check (char_length(btrim(position)) between 1 and 120),
  date_applied   date not null,
  status         public.application_status not null default 'no_response',
  location       text check (char_length(location) <= 200),
  work_type      public.work_type,
  allowance      text check (char_length(allowance) <= 100),
  source         text check (char_length(source) <= 200),
  job_link       text check (char_length(job_link) <= 2000 and job_link ~* '^https?://'),
  contact_name   text check (char_length(contact_name) <= 120),
  contact_email  text check (char_length(contact_email) <= 254 and contact_email ~ '^[^@\s]+@[^@\s]+$'),
  interview_date date,
  follow_up_date date,
  notes          text check (char_length(notes) <= 10000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.status_history (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  user_id        uuid not null references auth.users (id) on delete cascade,
  status         public.application_status not null,
  changed_at     timestamptz not null default now()
);

-- Indexes work like the index of a book: they let the database jump to rows.
create index applications_user_id_idx on public.applications (user_id);
create index status_history_application_id_idx on public.status_history (application_id, changed_at);
create index status_history_user_id_idx on public.status_history (user_id);

-- 3. Triggers: rules that run by themselves when a row changes ----------------

-- "private" is a schema (folder) that the website cannot reach.
create schema if not exists private;
revoke all on schema private from public;

create function private.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- "security definer" lets this function write history even though the user
-- is not allowed to write to status_history directly.
create function private.record_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.status_history (application_id, user_id, status)
  values (new.id, new.user_id, new.status);
  return null;
end;
$$;

revoke all on function private.set_updated_at() from public;
revoke all on function private.record_status() from public;

create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function private.set_updated_at();

create trigger applications_record_first_status
  after insert on public.applications
  for each row execute function private.record_status();

create trigger applications_record_status_change
  after update of status on public.applications
  for each row when (old.status is distinct from new.status)
  execute function private.record_status();

-- 4. Security -----------------------------------------------------------------

-- First take every permission away, then give back only what is needed.
-- "anon" is a visitor who is not logged in. It gets nothing.
revoke all on public.applications, public.status_history from anon, authenticated;
grant select, insert, update, delete on public.applications to authenticated;
grant select on public.status_history to authenticated;

alter table public.applications enable row level security;
alter table public.status_history enable row level security;

create policy "Owner can view" on public.applications
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Owner can add" on public.applications
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "Owner can edit" on public.applications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Owner can delete" on public.applications
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Owner can view" on public.status_history
  for select to authenticated using (user_id = (select auth.uid()));
