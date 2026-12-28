-- Milestone 8: internships you want to apply for but have not yet.

create table public.saved_jobs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  company    text not null check (char_length(btrim(company)) between 1 and 120),
  position   text not null check (char_length(btrim(position)) between 1 and 120),
  job_link   text check (char_length(job_link) <= 2000 and job_link ~* '^https?://'),
  closes_on  date,
  created_at timestamptz not null default now()
);
create index saved_jobs_user_id_idx on public.saved_jobs (user_id);

revoke all on public.saved_jobs from anon, authenticated;
grant select, insert, update, delete on public.saved_jobs to authenticated;
alter table public.saved_jobs enable row level security;

create policy "Owner can view" on public.saved_jobs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Owner can add" on public.saved_jobs
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Owner can edit" on public.saved_jobs
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Owner can delete" on public.saved_jobs
  for delete to authenticated using (user_id = (select auth.uid()));

-- "I applied": the saved job leaves the list and becomes an application, in one
-- step. Either both happen or neither. It runs with the person's own rights, so
-- it finds only their own rows. A second click finds nothing and adds nothing.
create function public.apply_to_saved_job(job uuid, applied date) returns uuid
language sql volatile security invoker set search_path = '' as $$
  with moved as (
    delete from public.saved_jobs where id = job returning company, position, job_link
  )
  insert into public.applications (company, position, job_link, date_applied)
  select company, position, job_link, applied from moved
  returning id;
$$;
revoke all on function public.apply_to_saved_job(uuid, date) from public, anon;
grant execute on function public.apply_to_saved_job(uuid, date) to authenticated;
