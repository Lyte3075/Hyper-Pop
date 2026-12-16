create table if not exists public.hyperpop_service_health_checks (
 id bigint generated always as identity primary key,
 service_name text not null,
 status text not null check (status in ('operational','degraded','down')),
 checked_at timestamptz not null default now()
);
create index if not exists hyperpop_service_health_checks_checked_idx on public.hyperpop_service_health_checks(checked_at desc);
alter table public.hyperpop_service_health_checks enable row level security;
revoke all on public.hyperpop_service_health_checks from anon, authenticated, public;
