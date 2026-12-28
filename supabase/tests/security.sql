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

reset role;
rollback;
select 'all security tests passed' as result;
