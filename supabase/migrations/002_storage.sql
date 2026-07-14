-- Storage buckets for AB-2-Z Store
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true, 5242880, array['image/jpeg','image/png','image/webp','image/svg+xml','image/gif']),
  ('banners', 'banners', true, 5242880, array['image/jpeg','image/png','image/webp','image/svg+xml']),
  ('brands', 'brands', true, 2097152, array['image/jpeg','image/png','image/webp','image/svg+xml']),
  ('reviews', 'reviews', true, 3145728, array['image/jpeg','image/png','image/webp']),
  ('tickets', 'tickets', false, 10485760, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('avatars', 'avatars', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Public read product images bucket"
  on storage.objects for select
  using (bucket_id in ('products','banners','brands','reviews','avatars'));

create policy "Authenticated upload product media"
  on storage.objects for insert
  with check (
    bucket_id in ('products','banners','brands','reviews','avatars','tickets')
    and auth.role() = 'authenticated'
  );

create policy "Admin update delete media"
  on storage.objects for update
  using (
    bucket_id in ('products','banners','brands','avatars','tickets')
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','manager'))
  );

create policy "Admin delete media"
  on storage.objects for delete
  using (
    bucket_id in ('products','banners','brands','reviews','avatars','tickets')
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','manager'))
  );
