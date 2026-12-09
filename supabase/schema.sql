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
create policy "read modules" on modules for select using (true);
create policy "add modules" on modules for insert with check (true);
