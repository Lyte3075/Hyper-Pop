
create table if not exists public.hyperpop_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hyperpop_push_subscriptions_account_idx
  on public.hyperpop_push_subscriptions(account_id);
alter table public.hyperpop_push_subscriptions enable row level security;
revoke all on public.hyperpop_push_subscriptions from anon, authenticated, public;
