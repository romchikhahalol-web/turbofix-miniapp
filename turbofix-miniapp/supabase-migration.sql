-- Run this in Supabase SQL Editor
-- https://app.supabase.com → SQL Editor

create table if not exists bookings (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now() not null,

  -- Service
  category_id text,
  category_label text not null,

  -- Generic subject fields (JSONB — works for any niche: car, patient, address, etc.)
  vehicle_fields jsonb default '{}'::jsonb,

  -- Schedule
  preferred_date date not null,
  preferred_time text not null,

  -- Client
  client_name text not null,
  client_phone text not null,
  comment text,

  -- Telegram
  telegram_user_id bigint,
  telegram_username text,

  -- Status
  status text default 'new' check (status in ('new', 'confirmed', 'completed', 'cancelled'))
);

-- Indexes
create index if not exists idx_bookings_status on bookings(status);
create index if not exists idx_bookings_date on bookings(preferred_date);
create index if not exists idx_bookings_created on bookings(created_at desc);

-- Enable RLS (do this after testing)
-- alter table bookings enable row level security;
-- Only the service role key (used server-side) can read/write:
-- create policy "service role only" on bookings using (auth.role() = 'service_role');
