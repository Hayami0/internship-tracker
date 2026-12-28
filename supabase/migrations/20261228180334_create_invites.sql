-- Invite codes. Someone can register only with a code that the owner made.
-- Each code works once, for 7 days.

create table private.invites (
  -- A hash is a one-way fingerprint. If someone ever reads this table, they
  -- still do not know the codes.
  code_hash  bytea primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_at    timestamptz,
  used_email text
);

-- No policies and no grants: only the functions below can use the table.
alter table private.invites enable row level security;
revoke all on private.invites from public, anon, authenticated;

-- Small letters, spaces and dashes do not matter when typing a code.
create function private.hash_invite(code text) returns bytea
language sql immutable set search_path = '' as $$
  select sha256(convert_to(regexp_replace(upper(code), '[^A-Z0-9]', '', 'g'), 'UTF8'));
$$;

-- Who may make codes. A row is added by hand in the SQL Editor, so nobody can
-- make themselves an owner from the website.
create table private.owners (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table private.owners enable row level security;
revoke all on private.owners from public, anon, authenticated;

create function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.owners where user_id = (select auth.uid()));
$$;

-- Makes a code and shows it once. Letters that look alike (I, O, 0, 1) are left out.
create function public.create_invite() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea := extensions.gen_random_bytes(12);
  code text := '';
begin
  if not public.is_owner() then
    raise insufficient_privilege using message = 'only the owner can invite people';
  end if;
  for i in 0..11 loop
    if i in (4, 8) then code := code || '-'; end if;
    code := code || substr(letters, get_byte(bytes, i) % 32 + 1, 1);
  end loop;
  insert into private.invites (code_hash) values (private.hash_invite(code));
  return code;
end;
$$;

-- What the owner sees on the profile page. For everyone else it is empty.
create function public.list_invites()
returns table (created_at timestamptz, expires_at timestamptz, used_at timestamptz, used_email text)
language sql stable security definer set search_path = '' as $$
  select i.created_at, i.expires_at, i.used_at, i.used_email
  from private.invites i
  where public.is_owner()
  order by i.created_at desc
  limit 20;
$$;

revoke all on function private.hash_invite(text) from public;
revoke all on function public.is_owner(), public.create_invite(), public.list_invites() from public, anon;
grant execute on function public.is_owner(), public.create_invite(), public.list_invites() to authenticated;

-- Supabase calls this before it makes any new account (Before User Created
-- hook). Without a good code, the account is not made. It uses up the code in
-- the same step, so two people cannot use one code at the same moment.
create function public.check_invite(event jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
begin
  update private.invites set used_at = now(), used_email = event -> 'user' ->> 'email'
  where code_hash = private.hash_invite(event -> 'user' -> 'user_metadata' ->> 'invite_code')
    and used_at is null and expires_at > now();
  if found then return '{}'::jsonb; end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'invite_not_valid'));
end;
$$;

revoke all on function public.check_invite(jsonb) from public, anon, authenticated;
grant execute on function public.check_invite(jsonb) to supabase_auth_admin;
