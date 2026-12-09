-- 002: Path-based storage policies for the ground-images bucket.
-- Uploads are stored at "<user_id>/<post_id>.jpg", so only the owner of that
-- folder may insert or delete the object. Run this after schema.sql.

drop policy if exists "Authenticated users can upload ground images" on storage.objects;
drop policy if exists "Users can delete own ground images" on storage.objects;

create policy "Users can upload ground images to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'ground-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own ground images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'ground-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
