create table if not exists public.hyperpop_stats_snapshots (
 id bigint generated always as identity primary key,
 captured_at timestamptz not null default now(),
 active_users integer not null default 0,
 active_sessions integer not null default 0,
 accounts integer not null default 0,
 visits integer not null default 0
);
create index if not exists hyperpop_stats_snapshots_captured_at_idx on public.hyperpop_stats_snapshots(captured_at desc);
alter table public.hyperpop_stats_snapshots enable row level security;
