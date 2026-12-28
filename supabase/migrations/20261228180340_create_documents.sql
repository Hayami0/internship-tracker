-- Private storage for each person's resume, cover letter, transcript and
-- placement letter. A bucket is a folder in Supabase Storage. This one is not
-- public, takes files up to 4 MB, and only these kinds of file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 4194304, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
]);

-- A file is stored as "<user id>/<kind>", so each person has at most four files
-- and can only reach their own.
create function private.is_my_document(bucket text, path text) returns boolean
language sql stable set search_path = '' as $$
  select bucket = 'documents' and path in (
    (select auth.uid())::text || '/resume',
    (select auth.uid())::text || '/cover_letter',
    (select auth.uid())::text || '/transcript',
    (select auth.uid())::text || '/placement_letter'
  );
$$;
revoke all on function private.is_my_document(text, text) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_my_document(text, text) to authenticated;

create policy "Owner can view documents" on storage.objects
  for select to authenticated using (private.is_my_document(bucket_id, name));
create policy "Owner can add documents" on storage.objects
  for insert to authenticated with check (private.is_my_document(bucket_id, name));
create policy "Owner can replace documents" on storage.objects
  for update to authenticated
  using (private.is_my_document(bucket_id, name)) with check (private.is_my_document(bucket_id, name));
create policy "Owner can delete documents" on storage.objects
  for delete to authenticated using (private.is_my_document(bucket_id, name));
