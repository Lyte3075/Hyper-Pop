create table if not exists public.hyperpop_service_status_history (
 id bigint generated always as identity primary key,
 service_name text not null,
 status text not null check (status in ('operational','degraded','down')),
 checked_at timestamptz not null default now()
);
create index if not exists hyperpop_service_status_history_checked_idx on public.hyperpop_service_status_history(checked_at desc);
alter table public.hyperpop_service_status_history enable row level security;
revoke all on public.hyperpop_service_status_history from anon, authenticated, public;
