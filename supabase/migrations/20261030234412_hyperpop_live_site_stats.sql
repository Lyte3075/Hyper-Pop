
create table if not exists public.hyperpop_site_visits (
  id bigint generated always as identity primary key,
  visitor_id text not null,
  page_path text not null default '/',
  visited_at timestamptz not null default now()
);
create index if not exists hyperpop_site_visits_visited_at_idx on public.hyperpop_site_visits(visited_at);
create table if not exists public.hyperpop_site_sessions (
  session_id text primary key,
  visitor_id text not null,
  account_id uuid references public.hyperpop_accounts(id) on delete set null,
  page_path text not null default '/',
  last_seen_at timestamptz not null default now(),
  started_at timestamptz not null default now()
);
create index if not exists hyperpop_site_sessions_last_seen_idx on public.hyperpop_site_sessions(last_seen_at);
alter table public.hyperpop_site_visits enable row level security;
alter table public.hyperpop_site_sessions enable row level security;
revoke all on public.hyperpop_site_visits, public.hyperpop_site_sessions from anon, authenticated, public;
