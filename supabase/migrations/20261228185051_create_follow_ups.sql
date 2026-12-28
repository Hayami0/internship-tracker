-- Milestone 7: follow-ups that were sent, and a weekly goal per person.

create table public.follow_ups (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  user_id        uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  sent_on        date not null,
  created_at     timestamptz not null default now()
);
create index follow_ups_application_id_idx on public.follow_ups (application_id, sent_on);
create index follow_ups_user_id_idx on public.follow_ups (user_id);

-- At most 2 follow-ups, at least 7 days apart. It runs with the person's own
-- rights, so for someone else's application it finds nothing and refuses.
create function private.check_follow_up() returns trigger
language plpgsql set search_path = '' as $$
declare
  applied date;
  sent int;
  last_sent date;
begin
  -- "for update" makes a second click wait for the first one, so two clicks at
  -- the same moment cannot both be saved.
  select date_applied into applied from public.applications
  where id = new.application_id for update;
  if not found then
    raise insufficient_privilege using message = 'follow_up_not_yours';
  end if;

  select count(*), max(sent_on) into sent, last_sent from public.follow_ups
  where application_id = new.application_id;
  if sent >= 2 then
    raise check_violation using message = 'follow_up_limit';
  end if;
  if new.sent_on < last_sent + 7 then
    raise check_violation using message = 'follow_up_too_soon';
  end if;
  -- One extra day, because the day starts earlier in Malaysia than in UTC.
  if new.sent_on < applied or new.sent_on > (now() at time zone 'UTC')::date + 1 then
    raise check_violation using message = 'follow_up_date';
  end if;
  return new;
end;
$$;
revoke all on function private.check_follow_up() from public;

create trigger follow_ups_check
  before insert on public.follow_ups
  for each row execute function private.check_follow_up();

create table public.settings (
  user_id     uuid primary key default auth.uid()
              references auth.users (id) on delete cascade,
  weekly_goal smallint check (weekly_goal between 1 and 50)
);

revoke all on public.follow_ups, public.settings from anon, authenticated;
grant select, insert, delete on public.follow_ups to authenticated;
grant select, insert, update on public.settings to authenticated;

alter table public.follow_ups enable row level security;
alter table public.settings enable row level security;

create policy "Owner can view" on public.follow_ups
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Owner can add" on public.follow_ups
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Owner can delete" on public.follow_ups
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Owner can view" on public.settings
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Owner can add" on public.settings
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Owner can edit" on public.settings
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
