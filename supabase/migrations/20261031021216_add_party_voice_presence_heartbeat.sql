alter table public.hyperpop_party_voice_members add column if not exists last_seen_at timestamptz not null default now();
