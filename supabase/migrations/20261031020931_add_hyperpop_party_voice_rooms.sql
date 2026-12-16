
create table if not exists public.hyperpop_party_voice_rooms (
 id uuid primary key default gen_random_uuid(),
 party_id uuid not null unique references public.hyperpop_parties(id) on delete cascade,
 created_by uuid not null references public.hyperpop_accounts(id) on delete cascade,
 status text not null default 'active',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '12 hours'
);
create table if not exists public.hyperpop_party_voice_members (
 room_id uuid not null references public.hyperpop_party_voice_rooms(id) on delete cascade,
 account_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
 joined_at timestamptz not null default now(),
 primary key(room_id,account_id)
);
create table if not exists public.hyperpop_party_voice_signals (
 id bigserial primary key,
 room_id uuid not null references public.hyperpop_party_voice_rooms(id) on delete cascade,
 from_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
 to_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
 kind text not null,
 payload jsonb not null,
 created_at timestamptz not null default now()
);
create index if not exists hyperpop_party_voice_signals_inbox on public.hyperpop_party_voice_signals(room_id,to_id,id);
