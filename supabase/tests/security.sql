-- Security tests. Everything runs inside one transaction that is rolled back,
-- so no test data is left behind. An error means a test failed.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-00000000000b', 'stranger@test.invalid');

-- ===== The owner =====
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';

insert into public.applications (company, position, date_applied)
values ('Test Company', 'Intern', '2026-12-01');

do $$
declare n int; app uuid;
begin
  select id into strict app from public.applications;
  assert (select status = 'no_response' from public.applications), 'new application starts as no_response';
  select count(*) into n from public.status_history;
  assert n = 1, 'adding an application saves its first status';

  update public.applications set notes = 'hello', status = 'no_response';
  select count(*) into n from public.status_history;
  assert n = 1, 'same status must not add history';

  update public.applications set status = 'got_response';
  update public.applications set status = 'accepted';
  select count(*) into n from public.status_history;
  assert n = 3, 'each status change adds one history row';

  begin
    update public.applications set user_id = '00000000-0000-4000-8000-00000000000b';
    raise exception 'FAILED: owner gave a row to someone else';
  exception when insufficient_privilege then null; end;

  begin
    insert into public.status_history (application_id, user_id, status)
    values (app, '00000000-0000-4000-8000-00000000000a', 'declined');
    raise exception 'FAILED: history was edited by hand';
  exception when insufficient_privilege then null; end;

  begin
    insert into public.applications (company, position, date_applied) values ('   ', 'Intern', '2026-12-01');
    raise exception 'FAILED: blank company was accepted';
  exception when check_violation then null; end;

  begin
    update public.applications set job_link = 'javascript:alert(1)';
    raise exception 'FAILED: unsafe link was accepted';
  exception when check_violation then null; end;
end $$;

-- ===== A stranger who somehow has an account =====
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}';

do $$
declare n int;
begin
  select count(*) into n from public.applications;
  assert n = 0, 'stranger must see no applications';
  select count(*) into n from public.status_history;
  assert n = 0, 'stranger must see no history';
  update public.applications set notes = 'hacked';
  get diagnostics n = row_count;
  assert n = 0, 'stranger must not edit';
  delete from public.applications;
  get diagnostics n = row_count;
  assert n = 0, 'stranger must not delete';
  begin
    insert into public.applications (user_id, company, position, date_applied)
    values ('00000000-0000-4000-8000-00000000000a', 'Fake', 'Fake', '2026-12-01');
    raise exception 'FAILED: stranger added a row as the owner';
  exception when insufficient_privilege then null; end;
end $$;

-- ===== A visitor who is not logged in =====
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';

do $$
begin
  begin
    perform 1 from public.applications;
    raise exception 'FAILED: visitor could read applications';
  exception when insufficient_privilege then null; end;
  begin
    perform 1 from public.status_history;
    raise exception 'FAILED: visitor could read history';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.applications (company, position, date_applied) values ('x', 'x', '2026-12-01');
    raise exception 'FAILED: visitor could add a row';
  exception when insufficient_privilege then null; end;
  assert public.keep_alive() = now(), 'the daily job can ask for the time, and only that';
  begin
    perform public.check_invite('{}');
    raise exception 'FAILED: visitor could try invite codes directly';
  exception when insufficient_privilege then null; end;
  begin
    perform public.create_invite();
    raise exception 'FAILED: visitor could make an invite code';
  exception when insufficient_privilege then null; end;
end $$;

-- ===== Deleting also removes the history =====
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';

do $$
declare n int;
begin
  assert (select notes = 'hello' from public.applications), 'owner data is unchanged by the stranger';
  delete from public.applications;
  select count(*) into n from public.status_history;
  assert n = 0, 'history is deleted with the application';
end $$;

-- ===== Documents =====
insert into storage.objects (bucket_id, name) values
  ('documents', '00000000-0000-4000-8000-00000000000a/resume');

do $$
begin
  assert (select count(*) from storage.objects) = 1, 'a person sees their own document';
  begin
    insert into storage.objects (bucket_id, name) values ('documents', '00000000-0000-4000-8000-00000000000a/film');
    raise exception 'FAILED: a fifth kind of file was accepted';
  exception when insufficient_privilege then null; end;
  begin
    insert into storage.objects (bucket_id, name) values ('documents', '00000000-0000-4000-8000-00000000000b/resume');
    raise exception 'FAILED: added a document for someone else';
  exception when insufficient_privilege then null; end;
end $$;

set local role anon;
do $$ begin
  assert (select count(*) from storage.objects) = 0, 'a visitor must see no documents';
end $$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}';
do $$
declare n int;
begin
  assert (select count(*) from storage.objects) = 0, 'another person must not see it';
  update storage.objects set name = '00000000-0000-4000-8000-00000000000b/resume';
  get diagnostics n = row_count;
  assert n = 0, 'another person must not take it';
end $$;

-- ===== Follow-ups and weekly goal =====
reset role;
insert into public.applications (id, user_id, company, position, date_applied) values
  ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-00000000000a', 'A', 'Intern', current_date - 40),
  ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-00000000000b', 'B', 'Intern', current_date - 40);
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';

create function pg_temp.follow_up(app text, sent date) returns text language plpgsql as $$
begin
  insert into public.follow_ups (application_id, sent_on) values (app::uuid, sent);
  return 'saved';
exception when others then return sqlerrm;
end;
$$;

do $$
declare
  mine constant text := '00000000-0000-4000-8000-0000000000a1';
  theirs constant text := '00000000-0000-4000-8000-0000000000b1';
begin
  assert pg_temp.follow_up(theirs, current_date) = 'follow_up_not_yours', 'not for another person''s application';
  assert pg_temp.follow_up(mine, current_date - 41) = 'follow_up_date', 'not before applying';
  assert pg_temp.follow_up(mine, current_date + 3) = 'follow_up_date', 'not in the future';
  assert pg_temp.follow_up(mine, current_date - 10) = 'saved', 'the first one is saved';
  assert pg_temp.follow_up(mine, current_date - 4) = 'follow_up_too_soon', 'not within 7 days';
  assert pg_temp.follow_up(mine, current_date - 20) = 'follow_up_too_soon', 'not before the first one';
  assert pg_temp.follow_up(mine, current_date - 3) = 'saved', 'the second one is saved after 7 days';
  assert pg_temp.follow_up(mine, current_date + 1) = 'follow_up_limit', 'never a third one';
  begin
    insert into public.follow_ups (application_id, user_id, sent_on)
    values (mine::uuid, '00000000-0000-4000-8000-00000000000b', current_date);
    raise exception 'FAILED: saved a follow-up for someone else';
  exception when insufficient_privilege or check_violation then null; end;
  begin
    update public.follow_ups set sent_on = current_date;
    raise exception 'FAILED: a follow-up was edited';
  exception when insufficient_privilege then null; end;

  insert into public.settings (weekly_goal) values (4);
  begin
    update public.settings set weekly_goal = 0;
    raise exception 'FAILED: a goal of 0 was accepted';
  exception when check_violation then null; end;
  insert into public.settings (placement_deadline) values (current_date + 30)
  on conflict (user_id) do update set placement_deadline = excluded.placement_deadline;
  assert (select weekly_goal = 4 and placement_deadline = current_date + 30 from public.settings), 'saving the deadline keeps the goal';
end $$;

set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}';
do $$
declare n int;
begin
  assert (select count(*) from public.follow_ups) = 0, 'another person must not see follow-ups';
  assert (select count(*) from public.settings) = 0, 'another person must not see the goal';
  delete from public.follow_ups;
  get diagnostics n = row_count;
  assert n = 0, 'another person must not delete follow-ups';
  update public.settings set weekly_goal = 1, placement_deadline = null;
  get diagnostics n = row_count;
  assert n = 0, 'another person must not change the goal';
  begin
    insert into public.settings (user_id, weekly_goal) values ('00000000-0000-4000-8000-00000000000a', 1)
    on conflict (user_id) do update set weekly_goal = 1;
    raise exception 'FAILED: changed someone else''s goal';
  exception when insufficient_privilege then null; end;
end $$;

set local role anon;
do $$
begin
  begin
    perform 1 from public.follow_ups;
    raise exception 'FAILED: visitor could read follow-ups';
  exception when insufficient_privilege then null; end;
  begin
    perform 1 from public.settings;
    raise exception 'FAILED: visitor could read goals';
  exception when insufficient_privilege then null; end;
end $$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';
do $$
begin
  delete from public.applications;
  assert (select count(*) from public.follow_ups) = 0, 'follow-ups are deleted with the application';
end $$;

-- ===== To-apply list =====
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';
insert into public.saved_jobs (id, company, position, job_link, closes_on) values
  ('00000000-0000-4000-8000-0000000000c1', 'Saved', 'Intern', 'https://saved.example', current_date + 3),
  ('00000000-0000-4000-8000-0000000000c2', 'Later', 'Intern', null, null);

do $$
begin
  begin
    update public.saved_jobs set user_id = '00000000-0000-4000-8000-00000000000b';
    raise exception 'FAILED: gave a saved job to someone else';
  exception when insufficient_privilege then null; end;
  begin
    update public.saved_jobs set job_link = 'javascript:alert(1)';
    raise exception 'FAILED: unsafe link was accepted';
  exception when check_violation then null; end;
end $$;

do $$
declare bad text;
begin
  foreach bad in array array['{unknown}', '{no_payment,payment_asked}', '{NULL}',
    '{ssm,ssm,ssm,ssm,ssm,ssm,ssm,ssm,ssm,ssm,ssm}'] loop
    begin
      update public.saved_jobs set checks = bad::text[];
      raise exception 'FAILED: strange checks were accepted: %', bad;
    exception when check_violation then null; end;
  end loop;
  update public.saved_jobs set checks = '{resume,payment_asked}';
end $$;

set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}';
do $$
declare n int;
begin
  assert (select count(*) from public.saved_jobs) = 0, 'another person must not see saved jobs';
  update public.saved_jobs set company = 'x', checks = '{}';
  get diagnostics n = row_count;
  assert n = 0, 'nor edit them';
  delete from public.saved_jobs;
  get diagnostics n = row_count;
  assert n = 0, 'nor delete them';
  assert public.apply_to_saved_job('00000000-0000-4000-8000-0000000000c1', current_date) is null, 'nor take them';
  begin
    insert into public.saved_jobs (user_id, company, position)
    values ('00000000-0000-4000-8000-00000000000a', 'x', 'x');
    raise exception 'FAILED: added a saved job for someone else';
  exception when insufficient_privilege then null; end;
end $$;

set local role anon;
do $$
begin
  begin
    perform 1 from public.saved_jobs;
    raise exception 'FAILED: visitor could read saved jobs';
  exception when insufficient_privilege then null; end;
  begin
    perform public.apply_to_saved_job('00000000-0000-4000-8000-0000000000c1', current_date);
    raise exception 'FAILED: visitor could move a saved job';
  exception when insufficient_privilege then null; end;
end $$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';
do $$
declare app uuid;
begin
  begin
    perform public.apply_to_saved_job('00000000-0000-4000-8000-0000000000c1', null);
    raise exception 'FAILED: applied without a date';
  exception when not_null_violation then null; end;
  assert (select count(*) from public.saved_jobs) = 2, 'when moving fails, nothing is lost';
  app := public.apply_to_saved_job('00000000-0000-4000-8000-0000000000c1', current_date);
  assert (select company = 'Saved' and job_link = 'https://saved.example' and status = 'no_response'
    and date_applied = current_date and checks = '{resume,payment_asked}' from public.applications where id = app), 'it becomes a normal application';
  assert (select count(*) from public.status_history where application_id = app) = 1, 'with its first status';
  assert (select count(*) from public.saved_jobs) = 1, 'and leaves the to-apply list';
  assert public.apply_to_saved_job('00000000-0000-4000-8000-0000000000c1', current_date) is null, 'a second click adds nothing';
  assert (select count(*) from public.applications) = 1, 'really nothing';
end $$;

set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}';

-- ===== Interview notes =====
set local role authenticated;
insert into public.applications (id, company, position, date_applied) values
  ('00000000-0000-4000-8000-0000000000d2', 'Theirs', 'Intern', current_date);
insert into public.interview_notes (application_id, held_on, questions) values
  ('00000000-0000-4000-8000-0000000000d2', current_date, 'x');
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';
insert into public.applications (id, company, position, date_applied) values
  ('00000000-0000-4000-8000-0000000000d1', 'Mine', 'Intern', current_date);
insert into public.interview_notes (application_id, held_on, questions) values
  ('00000000-0000-4000-8000-0000000000d1', current_date, 'Why us?');

do $$
begin
  begin
    insert into public.interview_notes (application_id, held_on, questions)
    values ('00000000-0000-4000-8000-0000000000d1', current_date, E' \n ');
    raise exception 'FAILED: an empty note was accepted';
  exception when check_violation then null; end;
  begin
    update public.interview_notes set answers = repeat('x', 5001);
    raise exception 'FAILED: a too long answer was accepted';
  exception when check_violation then null; end;
  begin
    update public.interview_notes set user_id = '00000000-0000-4000-8000-00000000000b';
    raise exception 'FAILED: gave notes to someone else';
  exception when insufficient_privilege then null; end;
  update public.interview_notes set improve = 'Slow down';
  assert found, 'the owner can edit notes';
end $$;

set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}';
do $$
declare n int;
begin
  assert (select count(*) from public.interview_notes) = 1, 'everyone sees only their own notes';
  begin
    insert into public.interview_notes (application_id, held_on, questions)
    values ('00000000-0000-4000-8000-0000000000d1', current_date, 'x');
    raise exception 'FAILED: added notes to another person''s application';
  exception when insufficient_privilege then null; end;
  begin
    update public.interview_notes set application_id = '00000000-0000-4000-8000-0000000000d1';
    raise exception 'FAILED: moved notes to another person''s application';
  exception when insufficient_privilege then null; end;
  update public.interview_notes set improve = 'x'
  where application_id = '00000000-0000-4000-8000-0000000000d1';
  get diagnostics n = row_count;
  assert n = 0, 'another person must not edit notes';
  delete from public.interview_notes where application_id = '00000000-0000-4000-8000-0000000000d1';
  get diagnostics n = row_count;
  assert n = 0, 'nor delete them';
end $$;

set local role anon;
do $$
begin
  begin
    perform 1 from public.interview_notes;
    raise exception 'FAILED: visitor could read notes';
  exception when insufficient_privilege then null; end;
end $$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';
do $$
begin
  assert (select improve = 'Slow down' from public.interview_notes), 'the notes are unchanged';
  delete from public.applications;
  assert (select count(*) from public.interview_notes) = 0, 'notes are deleted with the application';
end $$;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}';

-- ===== Invite codes =====
do $$
begin
  begin
    perform public.check_invite('{}');
    raise exception 'FAILED: logged-in person could try invite codes directly';
  exception when insufficient_privilege then null; end;
  begin
    perform public.create_invite();
    raise exception 'FAILED: a person who is not the owner made an invite code';
  exception when insufficient_privilege then null; end;
  begin
    perform 1 from private.invites;
    raise exception 'FAILED: logged-in person could read invite codes';
  exception when insufficient_privilege then null; end;
  begin
    insert into private.owners values ('00000000-0000-4000-8000-00000000000b');
    raise exception 'FAILED: someone made themselves an owner';
  exception when insufficient_privilege then null; end;
  assert not public.is_owner(), 'a normal person is not an owner';
end $$;

reset role;

create function pg_temp.may_register(details jsonb) returns boolean language sql volatile as $$
  select public.check_invite(jsonb_build_object('user', jsonb_build_object('email', 'f@test.invalid', 'user_metadata', details))) = '{}'::jsonb;
$$;

insert into private.owners values ('00000000-0000-4000-8000-00000000000a');
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';

do $$
declare code text := public.create_invite(); late text := public.create_invite();
begin
  assert code ~ '^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){2}$', 'the code has the expected shape';
  assert code <> late, 'every code is different';
  assert not pg_temp.may_register('{}'), 'no code: refused';
  assert not pg_temp.may_register('{"invite_code": null}'), 'empty code: refused';
  assert not pg_temp.may_register('{"invite_code": ""}'), 'blank code: refused';
  assert not pg_temp.may_register('{"invite_code": ["x"]}'), 'strange code: refused';
  assert not pg_temp.may_register('{"invite_code": "AAAA-AAAA-AAAA"}'), 'wrong code: refused';
  assert public.check_invite('{}') ? 'error', 'nothing sent: refused';
  assert public.check_invite(null) ? 'error', 'no event: refused';
  assert pg_temp.may_register(jsonb_build_object('invite_code', ' ' || lower(replace(code, '-', ' ')))),
    'a good code works, also in small letters';
  assert not pg_temp.may_register(jsonb_build_object('invite_code', code)), 'a code works only once';
  update private.invites set expires_at = now() where code_hash = private.hash_invite(late);
  assert not pg_temp.may_register(jsonb_build_object('invite_code', late)), 'an old code is refused';
  assert has_function_privilege('supabase_auth_admin', 'public.check_invite(jsonb)', 'execute'),
    'Supabase itself may check codes';
  assert (select count(*) from public.list_invites()) >= 2, 'the owner sees the codes';
  assert exists (select 1 from public.list_invites() where used_email = 'f@test.invalid'), 'and who used one';
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000b"}', true);
  assert (select count(*) from public.list_invites()) = 0, 'nobody else sees them';
end $$;

rollback;
select 'all security tests passed' as result;
