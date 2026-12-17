alter table public.hyperpop_announcements
  add column if not exists is_pinned boolean not null default false,
  add column if not exists pinned_at timestamptz;

create index if not exists hyperpop_announcements_pinned_order_idx
  on public.hyperpop_announcements (is_pinned desc, pinned_at desc, show_at desc);
