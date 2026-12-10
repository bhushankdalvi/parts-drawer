-- parts drawer: the modules table (Postgres, hosted on Supabase)
-- Run this whole file any time - it only creates what is missing.

create table if not exists modules (
  id text primary key,                      -- like "esp32-devkit", matches the image names
  name text not null,
  category text not null,
  qty integer not null default 1,
  location text,                            -- null until the owner sets it
  confidence text not null default 'check',  -- 'high' or 'check'
  summary text,
  facts jsonb not null default '[]'::jsonb,  -- the "good to know" lines
  seen_on text not null default '',          -- how the module was identified
  created_at timestamptz not null default now()
);

-- For a table created by an earlier version of this file: add what is new.
alter table modules add column if not exists facts jsonb not null default '[]'::jsonb;
alter table modules add column if not exists seen_on text not null default '';

-- Row Level Security: once enabled, nobody gets in unless a policy allows it.
alter table modules enable row level security;

-- Personal app with no login yet: everyone may read, anyone may add.
-- Tighten this (auth) before it is really public.
drop policy if exists "read modules" on modules;
drop policy if exists "add modules" on modules;
drop policy if exists "remove modules" on modules;
drop policy if exists "edit modules" on modules;
create policy "read modules" on modules for select using (true);
-- changing the library needs a logged-in user
create policy "add modules" on modules for insert to authenticated with check (true);
create policy "remove modules" on modules for delete to authenticated using (true);
create policy "edit modules" on modules for update to authenticated using (true) with check (true);

-- A saved scan photo lives in Supabase storage; null means the file in public/modules/.
alter table modules add column if not exists image_url text;

-- Storage bucket for module photos (public read, like the table).
insert into storage.buckets (id, name, public)
values ('modules', 'modules', true)
on conflict (id) do nothing;

drop policy if exists "read module photos" on storage.objects;
drop policy if exists "upload module photos" on storage.objects;
drop policy if exists "remove module photos" on storage.objects;
create policy "read module photos" on storage.objects for select using (bucket_id = 'modules');
create policy "upload module photos" on storage.objects for insert to authenticated with check (bucket_id = 'modules');
create policy "remove module photos" on storage.objects for delete to authenticated using (bucket_id = 'modules');
