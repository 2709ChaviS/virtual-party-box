-- Link-only access: no auth. All reads/writes go through server code using the service-role key.
create extension if not exists pgcrypto;

create table boxes (
  id uuid primary key default gen_random_uuid(),
  share_token_hash text not null unique,
  manage_token_hash text not null unique,
  recipient_name text not null,
  occasion text not null,
  reveal_at timestamptz not null,
  gift_rail text not null default 'upi' check (gift_rail in ('upi','solana')),
  gift_destination text,                 -- UPI ID now, wallet address later
  reveal_status text not null default 'locked' check (reveal_status in ('locked','unlocked','revealed')),
  created_at timestamptz not null default now()
);

create table contributions (
  id uuid primary key default gen_random_uuid(),
  box_id uuid not null references boxes on delete cascade,
  author_name text not null,
  device_hash text not null,             -- hashed per-device token, lets people delete their own posts
  kind text not null check (kind in ('meme','voice','video','text')),
  body text,
  media_path text,
  status text not null default 'pending' check (status in ('pending','approved','hidden')),
  is_thank_you boolean not null default false,
  created_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  box_id uuid not null references boxes on delete cascade,
  purpose text not null check (purpose in ('gift','reveal_fee')),
  rail text not null check (rail in ('upi','solana')),
  amount_minor bigint not null,          -- paise now; USDC/lamport units later
  currency text not null,                -- 'INR' now; 'USDC' / 'SOL' later
  reference text not null,               -- unique-paise code now; Solana Pay reference key later
  external_id text,                      -- UTR now; transaction signature later
  status text not null default 'pending' check (status in ('pending','confirmed','expired')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unique (rail, reference)
);

alter table boxes enable row level security;
alter table contributions enable row level security;
alter table payments enable row level security;
-- No policies on purpose: the public anon key can read nothing.
