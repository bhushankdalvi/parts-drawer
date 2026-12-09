-- parts drawer: the modules table (Postgres, hosted on Supabase)
-- run this once: Supabase dashboard -> SQL Editor -> New query -> paste -> Run

create table if not exists modules (
  id text primary key,                      -- like "esp32-devkit", matches the image names
  name text not null,
  category text not null,
  qty integer not null default 1,
  location text,                            -- null until the owner sets it
  confidence text not null default 'check',  -- 'high' or 'check'
  summary text,
  created_at timestamptz not null default now()
);

-- Row Level Security: once enabled, nobody gets in unless a policy allows it.
alter table modules enable row level security;

-- Personal app with no login yet: everyone may read, anyone may add.
-- Tighten this (auth) before it is really public.
create policy "read modules" on modules for select using (true);
create policy "add modules" on modules for insert with check (true);
