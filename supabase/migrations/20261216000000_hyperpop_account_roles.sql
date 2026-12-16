create table if not exists public.hyperpop_account_roles (
  account_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
  role text not null check (role in ('announcements')),
  granted_by uuid references public.hyperpop_accounts(id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (account_id, role)
);

create index if not exists hyperpop_account_roles_role_idx
  on public.hyperpop_account_roles(role, account_id);

alter table public.hyperpop_account_roles enable row level security;
revoke all on public.hyperpop_account_roles from anon, authenticated;
grant all on public.hyperpop_account_roles to service_role;
