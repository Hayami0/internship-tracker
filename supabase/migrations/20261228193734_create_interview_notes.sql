-- Milestone 10: what was asked in an interview, what you answered, what to improve.

create table public.interview_notes (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  user_id        uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  held_on        date not null,
  questions      text check (char_length(questions) <= 5000),
  answers        text check (char_length(answers) <= 5000),
  improve        text check (char_length(improve) <= 5000),
  created_at     timestamptz not null default now(),
  constraint interview_notes_not_empty
    check (btrim(concat(questions, answers, improve), E' \n\t') <> '')
);
create index interview_notes_application_id_idx on public.interview_notes (application_id, held_on);
create index interview_notes_user_id_idx on public.interview_notes (user_id);

revoke all on public.interview_notes from anon, authenticated;
grant select, insert, update, delete on public.interview_notes to authenticated;
alter table public.interview_notes enable row level security;

-- Adding and editing also check that the application itself is yours.
create policy "Owner can view" on public.interview_notes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Owner can add" on public.interview_notes
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = (select auth.uid())
    )
  );
create policy "Owner can edit" on public.interview_notes
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = (select auth.uid())
    )
  );
create policy "Owner can delete" on public.interview_notes
  for delete to authenticated using (user_id = (select auth.uid()));
