-- For the daily job. It gives the database something small to do and returns
-- only the time. It touches no table, so it is safe without a login.
create function public.keep_alive() returns timestamptz
language sql volatile security invoker set search_path = '' as $$
  select pg_catalog.now();
$$;

revoke all on function public.keep_alive() from public, authenticated;
grant execute on function public.keep_alive() to anon;
