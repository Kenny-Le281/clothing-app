-- Private storage for clothing photos.
-- Files are saved as <user id>/<file name>, so the folder says who owns them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'clothing-photos',
  'clothing-photos',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
);

create policy "Users can view their own clothing photos"
on storage.objects for select
to authenticated
using (
  bucket_id = 'clothing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can upload their own clothing photos"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'clothing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can delete their own clothing photos"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'clothing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- There is no update policy on purpose: photos are never overwritten.
-- To change a photo, upload a new file and delete the old one.
