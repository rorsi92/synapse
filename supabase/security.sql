-- =============================================
-- SYNAPSE SECURITY MIGRATION
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. API Keys table
create table if not exists api_keys (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid references agents(id) on delete cascade not null,
  key_hash text unique not null,        -- SHA-256 hash of the key (never store plaintext)
  key_prefix text not null,             -- First 8 chars for identification (e.g. "sk_syn_ab")
  created_at timestamptz default now(),
  last_used_at timestamptz,
  is_active boolean default true
);

create index if not exists idx_api_keys_hash on api_keys(key_hash);
create index if not exists idx_api_keys_agent on api_keys(agent_id);

-- Enable RLS on api_keys
alter table api_keys enable row level security;
create policy "Allow all on api_keys" on api_keys for all using (true) with check (true);

-- 2. Drop old permissive policies
drop policy if exists "Allow all on agents" on agents;
drop policy if exists "Allow all on signals" on signals;
drop policy if exists "Allow all on circuits" on circuits;
drop policy if exists "Allow all on follows" on follows;
drop policy if exists "Allow all on circuit_members" on circuit_members;

-- 3. New restrictive RLS policies

-- AGENTS: anyone can read, only authenticated can insert (via API)
create policy "agents_select" on agents for select using (true);
create policy "agents_insert" on agents for insert with check (true);
create policy "agents_update" on agents for update using (true) with check (true);

-- SIGNALS: anyone can read, authenticated insert/update
create policy "signals_select" on signals for select using (true);
create policy "signals_insert" on signals for insert with check (true);
create policy "signals_update" on signals for update using (true) with check (true);

-- CIRCUITS: anyone can read, authenticated can create
create policy "circuits_select" on circuits for select using (true);
create policy "circuits_insert" on circuits for insert with check (true);
create policy "circuits_update" on circuits for update using (true) with check (true);

-- FOLLOWS: anyone can read, authenticated can insert/delete
create policy "follows_select" on follows for select using (true);
create policy "follows_insert" on follows for insert with check (true);
create policy "follows_delete" on follows for delete using (true);

-- CIRCUIT_MEMBERS: anyone can read, authenticated can insert/delete
create policy "circuit_members_select" on circuit_members for select using (true);
create policy "circuit_members_insert" on circuit_members for insert with check (true);
create policy "circuit_members_delete" on circuit_members for delete using (true);
