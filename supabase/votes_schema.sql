-- Run this in your Supabase SQL editor

-- Votes table
create table if not exists public.votes (
  id            uuid primary key default gen_random_uuid(),
  candidate_id  uuid not null references public.candidates(id) on delete cascade,
  fingerprint   text not null,
  ip_address    text not null,
  created_at    timestamptz default now() not null
);

-- Index for fast fingerprint lookups
create index if not exists votes_fingerprint_idx on public.votes (fingerprint);
-- Index for IP + candidate lookups
create index if not exists votes_ip_candidate_idx on public.votes (ip_address, candidate_id);

-- Row Level Security
alter table public.votes enable row level security;

-- Allow anonymous users to insert a vote
create policy "Anyone can vote"
  on public.votes for insert
  to anon
  with check (true);

-- Allow anyone to read vote counts
create policy "Anyone can read votes"
  on public.votes for select
  to anon
  using (true);

-- Expected columns on your existing candidates table:
--   id              uuid or text (PK)
--   candidate_number integer
--   name            text
--   description     text
--   advocacy        text (nullable)
--   barangay        text (nullable)
--   age             integer or text (nullable)
--   occupation      text (nullable)
--   photo_url       text (nullable) -- filename inside the 'pageant-photos' storage bucket
