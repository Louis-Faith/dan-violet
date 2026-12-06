-- Dan & Violet couple video library. Run once in Supabase SQL Editor.
-- Videos are publicly playable; only the authorised organiser can upload/delete.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('wedding-videos','wedding-videos',true,104857600,array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Wedding videos are publicly viewable" on storage.objects;
create policy "Wedding videos are publicly viewable" on storage.objects for select to anon,authenticated using (bucket_id='wedding-videos');

drop policy if exists "Organiser can upload wedding videos" on storage.objects;
create policy "Organiser can upload wedding videos" on storage.objects for insert to authenticated with check (bucket_id='wedding-videos' and (storage.foldername(name))[1]='videos' and (auth.jwt()->>'email')='organiser@example.com');

drop policy if exists "Organiser can delete wedding videos" on storage.objects;
create policy "Organiser can delete wedding videos" on storage.objects for delete to authenticated using (bucket_id='wedding-videos' and (storage.foldername(name))[1]='videos' and (auth.jwt()->>'email')='organiser@example.com');
