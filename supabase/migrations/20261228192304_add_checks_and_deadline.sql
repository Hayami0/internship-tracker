-- Milestone 9: checks before you send or accept, and the placement deadline.

-- The names of the boxes you ticked. "payment_asked" is a warning, so it cannot
-- stand beside "no_payment".
alter table public.applications add column checks text[] not null default '{}'
  constraint applications_checks_known check (
    cardinality(checks) <= 10
    and checks <@ array['resume', 'cover_letter', 'course', 'ssm', 'phone', 'no_payment',
      'payment_asked', 'allowance', 'dates', 'university']
    and not checks @> array['no_payment', 'payment_asked']
  );
alter table public.saved_jobs add column checks text[] not null default '{}'
  constraint saved_jobs_checks_known check (
    cardinality(checks) <= 10
    and checks <@ array['resume', 'cover_letter', 'course', 'ssm', 'phone', 'no_payment',
      'payment_asked', 'allowance', 'dates', 'university']
    and not checks @> array['no_payment', 'payment_asked']
  );

alter table public.settings add column placement_deadline date;

-- The same as before, but the checks move along with the job.
create or replace function public.apply_to_saved_job(job uuid, applied date) returns uuid
language sql volatile security invoker set search_path = '' as $$
  with moved as (
    delete from public.saved_jobs where id = job
    returning company, position, job_link, checks
  )
  insert into public.applications (company, position, job_link, date_applied, checks)
  select company, position, job_link, applied, checks from moved
  returning id;
$$;
