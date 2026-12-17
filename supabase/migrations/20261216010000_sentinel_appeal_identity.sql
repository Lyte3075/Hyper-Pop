alter table public.hyperpop_sentinel_appeals
  add column if not exists device_id uuid references public.hyperpop_sentinel_devices(id) on delete set null,
  add column if not exists device_key text,
  add column if not exists submitted_ip inet,
  add column if not exists ban_network_ip inet,
  add column if not exists device_info jsonb not null default '{}'::jsonb,
  add column if not exists user_agent text;

create index if not exists hyperpop_sentinel_appeals_device_idx
  on public.hyperpop_sentinel_appeals(device_id);
