create table if not exists public.business_content (
  slug text primary key check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  business_name text not null,
  published boolean not null default true,
  daily_menu_enabled boolean not null default false,
  daily_menu_title text not null default 'Menu del giorno',
  daily_menu_date_label text not null default '',
  daily_menu_valid_until date,
  daily_menu_image_url text not null default '',
  daily_menu_alt text not null default '',
  daily_menu_note text not null default '',
  catalog jsonb not null default '{"type":"menu","title":"Menu e prezzi","categories":[]}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create index if not exists business_content_updated_by_idx
on public.business_content (updated_by);

alter table public.business_content enable row level security;

create policy "Public can read published business content"
on public.business_content for select
to anon, authenticated
using (published = true);

create policy "DDS admins can insert business content"
on public.business_content for insert
to authenticated
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin');

create policy "DDS admins can update business content"
on public.business_content for update
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin')
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin');

create policy "DDS admins can delete business content"
on public.business_content for delete
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin');

grant select on table public.business_content to anon, authenticated;
grant insert, update, delete on table public.business_content to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dds-public-assets',
  'dds-public-assets',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "DDS admins can inspect uploaded assets"
on storage.objects for select
to authenticated
using (
  bucket_id = 'dds-public-assets'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin'
);

create policy "DDS admins can upload assets"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'dds-public-assets'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin'
);

create policy "DDS admins can replace assets"
on storage.objects for update
to authenticated
using (
  bucket_id = 'dds-public-assets'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin'
)
with check (
  bucket_id = 'dds-public-assets'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin'
);

create policy "DDS admins can delete assets"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'dds-public-assets'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'dds_admin'
);
