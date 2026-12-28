-- Only for testing on a plain local PostgreSQL: a tiny copy of the parts of
-- Supabase that the migration needs. Never run this on Supabase itself.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as
$$ select (current_setting('request.jwt.claims', true)::jsonb ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
-- Imitate Supabase's generous defaults, so the test proves we remove them.
alter default privileges in schema public grant all on tables to anon, authenticated;
