
create or replace function public.hyperpop_group_add_members(p_token uuid, p_data jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
 v_me uuid;
 v_conversation uuid;
 v_target uuid;
 v_added integer := 0;
begin
 select s.account_id into v_me
 from public.hyperpop_sessions s
 where s.token=p_token and s.expires_at>now();
 if v_me is null then return jsonb_build_object('ok',false,'error','Please sign in again to use social features.'); end if;
 begin v_conversation := (p_data->>'conversation_id')::uuid;
 exception when others then return jsonb_build_object('ok',false,'error','Invalid group chat.'); end;
 if not exists(
   select 1 from public.hyperpop_conversations c
   join public.hyperpop_conversation_members cm on cm.conversation_id=c.id
   where c.id=v_conversation and c.kind='group' and cm.account_id=v_me
 ) then return jsonb_build_object('ok',false,'error','Group chat not found.'); end if;
 if jsonb_typeof(p_data->'friend_ids') <> 'array' or jsonb_array_length(p_data->'friend_ids')<1 then
   return jsonb_build_object('ok',false,'error','Choose at least one friend to add.');
 end if;
 for v_target in select distinct value::uuid from jsonb_array_elements_text(p_data->'friend_ids') loop
   if v_target=v_me or not exists(
     select 1 from public.hyperpop_friendships f
     where f.status='accepted' and ((f.requester_id=v_me and f.addressee_id=v_target) or (f.requester_id=v_target and f.addressee_id=v_me))
   ) then return jsonb_build_object('ok',false,'error','You can only add existing friends.'); end if;
 end loop;
 if (select count(*) from public.hyperpop_conversation_members where conversation_id=v_conversation)
      + (select count(distinct value::uuid) from jsonb_array_elements_text(p_data->'friend_ids') x(value)
         where not exists(select 1 from public.hyperpop_conversation_members cm where cm.conversation_id=v_conversation and cm.account_id=x.value::uuid)) > 10
 then return jsonb_build_object('ok',false,'error','Group chats can have up to 10 members.'); end if;
 for v_target in select distinct value::uuid from jsonb_array_elements_text(p_data->'friend_ids') loop
   insert into public.hyperpop_conversation_members(conversation_id,account_id)
   values(v_conversation,v_target) on conflict(conversation_id,account_id) do nothing;
   if found then v_added:=v_added+1; end if;
 end loop;
 return jsonb_build_object('ok',true,'added',v_added);
end;
$$;

create table if not exists public.hyperpop_group_voice_rooms (
 id uuid primary key default gen_random_uuid(),
 conversation_id uuid not null references public.hyperpop_conversations(id) on delete cascade,
 created_by uuid not null references public.hyperpop_accounts(id) on delete cascade,
 status text not null default 'active' check(status in ('active','ended')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 expires_at timestamptz not null
);
create unique index if not exists hyperpop_group_voice_one_active_room
 on public.hyperpop_group_voice_rooms(conversation_id) where status='active';

create table if not exists public.hyperpop_group_voice_members (
 room_id uuid not null references public.hyperpop_group_voice_rooms(id) on delete cascade,
 account_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
 joined_at timestamptz not null default now(),
 last_seen_at timestamptz not null default now(),
 primary key(room_id,account_id)
);
create table if not exists public.hyperpop_group_voice_signals (
 id bigint generated always as identity primary key,
 room_id uuid not null references public.hyperpop_group_voice_rooms(id) on delete cascade,
 from_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
 to_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
 kind text not null check(kind in ('offer','answer','ice','leave')),
 payload jsonb not null,
 created_at timestamptz not null default now()
);
create index if not exists hyperpop_group_voice_signals_inbox
 on public.hyperpop_group_voice_signals(room_id,to_id,id);
alter table public.hyperpop_group_voice_rooms enable row level security;
alter table public.hyperpop_group_voice_members enable row level security;
alter table public.hyperpop_group_voice_signals enable row level security;
