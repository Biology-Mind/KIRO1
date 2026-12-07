-- Kiro Life starter schema (PostgreSQL / Supabase)
-- This is a data-model starting point, not a complete production authorization layer.
-- Do not let the browser directly change wallet balances. Route economy mutations through
-- a trusted backend / carefully-reviewed SECURITY DEFINER RPC with idempotency and audit.

create extension if not exists pgcrypto;

create table if not exists public.game_profiles (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id bigint not null unique,
  display_name text not null check (char_length(display_name) between 1 and 24),
  gender text not null check (gender in ('male', 'female')),
  age integer not null check (age between 18 and 80),
  city text not null default 'القاهرة الجديدة',
  personality text not null default 'طموح',
  level integer not null default 1 check (level >= 1),
  xp integer not null default 0 check (xp >= 0),
  health integer not null default 100 check (health between 0 and 100),
  energy integer not null default 100 check (energy between 0 and 100),
  mood integer not null default 80 check (mood between 0 and 100),
  job_title text not null default 'باحث عن فرصة',
  salary_monthly bigint not null default 0 check (salary_monthly >= 0),
  relationship_status text not null default 'single',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_accounts (
  profile_id uuid primary key references public.game_profiles(id) on delete cascade,
  cash_balance bigint not null default 1500 check (cash_balance >= 0),
  bank_balance bigint not null default 5000 check (bank_balance >= 0),
  currency_code text not null default 'KGP',
  updated_at timestamptz not null default now()
);

create table if not exists public.game_transactions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.game_profiles(id) on delete cascade,
  idempotency_key text not null,
  transaction_type text not null check (transaction_type in ('deposit', 'withdraw', 'salary', 'purchase', 'transfer_in', 'transfer_out', 'refund', 'adjustment')),
  amount bigint not null check (amount > 0),
  cash_delta bigint not null default 0,
  bank_delta bigint not null default 0,
  description text not null default '',
  created_at timestamptz not null default now(),
  unique(profile_id, idempotency_key)
);

create index if not exists game_transactions_profile_created_idx
  on public.game_transactions(profile_id, created_at desc);

create table if not exists public.game_assets (
  id uuid primary key default gen_random_uuid(),
  owner_profile_id uuid not null references public.game_profiles(id) on delete cascade,
  asset_type text not null check (asset_type in ('property', 'vehicle', 'business', 'item')),
  asset_code text not null,
  display_name text not null,
  purchase_price bigint not null check (purchase_price >= 0),
  acquired_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists game_assets_owner_idx on public.game_assets(owner_profile_id);

create table if not exists public.game_jobs (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.game_profiles(id) on delete cascade,
  job_code text not null,
  title text not null,
  monthly_salary bigint not null check (monthly_salary >= 0),
  status text not null default 'active' check (status in ('active', 'ended', 'suspended')),
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists public.game_relationships (
  id uuid primary key default gen_random_uuid(),
  requester_profile_id uuid not null references public.game_profiles(id) on delete cascade,
  target_profile_id uuid not null references public.game_profiles(id) on delete cascade,
  relationship_type text not null check (relationship_type in ('friend', 'romantic', 'marriage')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'ended')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (requester_profile_id <> target_profile_id),
  unique(requester_profile_id, target_profile_id, relationship_type)
);

-- Production follow-up:
-- 1. Keep RLS enabled and grant no direct UPDATE on game_accounts to anon/authenticated.
-- 2. Authenticate Telegram initData in a trusted API, map telegram_user_id to profile_id.
-- 3. Execute deposit/withdraw/salary/purchase in one DB transaction with row locks.
-- 4. Use unique idempotency keys and write game_transactions atomically with balance changes.
-- 5. Validate both parties' consent for relationship and marriage transitions server-side.
