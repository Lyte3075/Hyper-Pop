-- Per-tab presence sessions let Hyper-Pop distinguish active users from stale
-- status preferences, while retaining Online / Idle / DND / Invisible as preferences.
create table if not exists public.hyperpop_presence_sessions (
  account_id uuid not null references public.hyperpop_accounts(id) on delete cascade,
  session_id text not null check (length(session_id) between 12 and 80),
  last_seen_at timestamptz not null default now(),
  primary key (account_id, session_id)
);
create index if not exists hyperpop_presence_sessions_last_seen_idx
  on public.hyperpop_presence_sessions(last_seen_at);
alter table public.hyperpop_presence_sessions enable row level security;
revoke all on table public.hyperpop_presence_sessions from anon, authenticated;

create or replace function public.hyperpop_presence_heartbeat(
  p_token uuid,
  p_session_id text,
  p_online boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_me uuid;
  v_status text;
begin
  select account_id into v_me
  from public.hyperpop_sessions
  where token = p_token and expires_at > now();

  if v_me is null then
    return jsonb_build_object('ok', false, 'error', 'Please sign in again.');
  end if;
  if p_session_id is null or length(p_session_id) < 12 or length(p_session_id) > 80
     or p_session_id !~ '^[A-Za-z0-9_-]+$' then
    return jsonb_build_object('ok', false, 'error', 'Invalid presence session.');
  end if;

  if coalesce(p_online, true) then
    insert into public.hyperpop_presence_sessions(account_id, session_id, last_seen_at)
    values (v_me, p_session_id, now())
    on conflict (account_id, session_id)
    do update set last_seen_at = excluded.last_seen_at;

    insert into public.hyperpop_user_presence(account_id, last_seen_at)
    values (v_me, now())
    on conflict (account_id)
    do update set last_seen_at = excluded.last_seen_at;

    delete from public.hyperpop_presence_sessions
    where account_id = v_me and last_seen_at < now() - interval '1 day';
  else
    delete from public.hyperpop_presence_sessions
    where account_id = v_me and session_id = p_session_id;
  end if;

  select coalesce(status, 'online') into v_status
  from public.hyperpop_user_presence where account_id = v_me;

  return jsonb_build_object(
    'ok', true,
    'online', coalesce(p_online, true),
    'status', coalesce(v_status, 'online')
  );
end;
$function$;

revoke all on function public.hyperpop_presence_heartbeat(uuid, text, boolean) from public;
grant execute on function public.hyperpop_presence_heartbeat(uuid, text, boolean) to anon, authenticated;

-- Notifications are polled separately. They must not keep a hidden or stale
-- browser session marked as online.
do $migration$
declare
  src text;
  old_presence text := $old$
  insert into public.hyperpop_user_presence(account_id,last_seen_at)
    values(v_me,now())
  on conflict(account_id) do update set last_seen_at=now();
$old$;
begin
  select pg_get_functiondef('public.hyperpop_social_notifications(uuid)'::regprocedure) into src;
  if position(old_presence in src) > 0 then
    src := replace(src, old_presence, '');
    execute src;
  end if;
end
$migration$;

-- Social lists now use active browser sessions (75-second lease), not a stale
-- last_seen_at timestamp refreshed by unrelated notification polling.
do $migration$
declare
  src text;
  old_online text := $old$(coalesce(p.status,'online') in ('online','idle','dnd') and p.last_seen_at>now()-interval '5 minutes')$old$;
  new_online text := $new$(coalesce(p.status,'online') in ('online','idle','dnd') and exists (
    select 1 from public.hyperpop_presence_sessions ps
    where ps.account_id = a.id and ps.last_seen_at > now() - interval '75 seconds'
  ))$new$;
  old_send text := $old$   insert into public.hyperpop_messages(conversation_id,sender_id,body) values(v_conversation,v_me,v_body);$old$;
  new_send text := $new$
   if exists (
     select 1
     from public.hyperpop_conversation_members other_member
     join public.hyperpop_user_blocks b
       on (b.blocker_id = v_me and b.blocked_id = other_member.account_id)
       or (b.blocker_id = other_member.account_id and b.blocked_id = v_me)
     where other_member.conversation_id = v_conversation
       and other_member.account_id <> v_me
   ) then
     return jsonb_build_object('ok',false,'error','This conversation is unavailable because one account has blocked the other.');
   end if;
   insert into public.hyperpop_messages(conversation_id,sender_id,body) values(v_conversation,v_me,v_body);$new$;
begin
  select pg_get_functiondef('public.hyperpop_social(uuid,text,jsonb)'::regprocedure) into src;
  if position(old_online in src) > 0 then
    src := replace(src, old_online, new_online);
  end if;
  if position(old_send in src) > 0 then
    src := replace(src, old_send, new_send);
  end if;
  execute src;
end
$migration$;

create or replace function public.hyperpop_public_profile(p_username text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select coalesce(
    (
      select jsonb_build_object(
        'ok', true,
        'username', a.username,
        'display_name', a.display_name,
        'avatar_url', a.avatar_url,
        'bio', a.bio,
        'created_at', a.created_at,
        'online', (
          coalesce(p.status, 'online') in ('online','idle','dnd')
          and exists (
            select 1 from public.hyperpop_presence_sessions ps
            where ps.account_id = a.id
              and ps.last_seen_at > now() - interval '75 seconds'
          )
        ),
        'status', case
          when coalesce(p.status, 'online') = 'invisible' then 'offline'
          when coalesce(p.status, 'online') in ('online','idle','dnd')
            and exists (
              select 1 from public.hyperpop_presence_sessions ps
              where ps.account_id = a.id
                and ps.last_seen_at > now() - interval '75 seconds'
            ) then coalesce(p.status, 'online')
          else 'offline'
        end
      )
      from public.hyperpop_accounts a
      left join public.hyperpop_user_presence p on p.account_id = a.id
      where lower(a.username) = lower(trim(coalesce(p_username, '')))
      limit 1
    ),
    jsonb_build_object('ok', false, 'error', 'That profile could not be found.')
  );
$function$;

create or replace function public.hyperpop_profile_relationship(p_token uuid, p_username text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_me uuid;
  v_target uuid;
begin
  select account_id into v_me
  from public.hyperpop_sessions
  where token = p_token and expires_at > now();
  if v_me is null then
    return jsonb_build_object('ok', false, 'error', 'Sign in to interact with profiles.');
  end if;

  select id into v_target
  from public.hyperpop_accounts
  where lower(username) = lower(left(trim(coalesce(p_username, '')), 20));
  if v_target is null then
    return jsonb_build_object('ok', false, 'error', 'That profile could not be found.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'is_self', v_target = v_me,
    'is_friend', exists (
      select 1 from public.hyperpop_friendships f
      where f.status = 'accepted'
        and ((f.requester_id = v_me and f.addressee_id = v_target)
          or (f.requester_id = v_target and f.addressee_id = v_me))
    ),
    'request_sent', exists (
      select 1 from public.hyperpop_friendships f
      where f.status = 'pending' and f.requester_id = v_me and f.addressee_id = v_target
    ),
    'request_received', exists (
      select 1 from public.hyperpop_friendships f
      where f.status = 'pending' and f.requester_id = v_target and f.addressee_id = v_me
    ),
    'is_blocked_by_me', exists (
      select 1 from public.hyperpop_user_blocks b
      where b.blocker_id = v_me and b.blocked_id = v_target
    ),
    'is_blocked_by_them', exists (
      select 1 from public.hyperpop_user_blocks b
      where b.blocker_id = v_target and b.blocked_id = v_me
    )
  );
end;
$function$;

create or replace function public.hyperpop_profile_action(p_token uuid, p_action text, p_username text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_me uuid;
  v_target uuid;
  v_conversation uuid;
begin
  select account_id into v_me
  from public.hyperpop_sessions
  where token = p_token and expires_at > now();
  if v_me is null then
    return jsonb_build_object('ok', false, 'error', 'Please sign in again.');
  end if;

  select id into v_target
  from public.hyperpop_accounts
  where lower(username) = lower(left(trim(coalesce(p_username, '')), 20));
  if v_target is null or v_target = v_me then
    return jsonb_build_object('ok', false, 'error', 'That account is unavailable.');
  end if;

  if p_action in ('friend_request','friend_accept') and exists (
    select 1 from public.hyperpop_user_blocks b
    where (b.blocker_id = v_me and b.blocked_id = v_target)
       or (b.blocker_id = v_target and b.blocked_id = v_me)
  ) then
    return jsonb_build_object('ok', false, 'error', 'This account is unavailable for friend requests.');
  end if;

  if p_action = 'friend_request' then
    if exists (
      select 1 from public.hyperpop_friendships f
      where f.status in ('pending','accepted')
        and ((f.requester_id = v_me and f.addressee_id = v_target)
          or (f.requester_id = v_target and f.addressee_id = v_me))
    ) then
      return jsonb_build_object('ok', false, 'error', 'A request or friendship already exists.');
    end if;
    insert into public.hyperpop_friendships(requester_id, addressee_id, status)
    values (v_me, v_target, 'pending')
    on conflict (requester_id, addressee_id)
    do update set status = 'pending', updated_at = now();
    return jsonb_build_object('ok', true, 'action', p_action);
  elsif p_action = 'friend_accept' then
    update public.hyperpop_friendships
    set status = 'accepted', updated_at = now()
    where requester_id = v_target and addressee_id = v_me and status = 'pending';
    if not found then
      return jsonb_build_object('ok', false, 'error', 'That friend request is no longer available.');
    end if;
    insert into public.hyperpop_conversations(kind, created_by)
    values ('direct', v_me) returning id into v_conversation;
    insert into public.hyperpop_conversation_members(conversation_id, account_id)
    values (v_conversation, v_me), (v_conversation, v_target);
    return jsonb_build_object('ok', true, 'action', p_action);
  elsif p_action = 'unfriend' then
    delete from public.hyperpop_friendships
    where status = 'accepted'
      and ((requester_id = v_me and addressee_id = v_target)
        or (requester_id = v_target and addressee_id = v_me));
    return jsonb_build_object('ok', true, 'action', p_action);
  elsif p_action = 'block' then
    insert into public.hyperpop_user_blocks(blocker_id, blocked_id)
    values (v_me, v_target)
    on conflict do nothing;
    delete from public.hyperpop_friendships
    where (requester_id = v_me and addressee_id = v_target)
       or (requester_id = v_target and addressee_id = v_me);
    return jsonb_build_object('ok', true, 'action', p_action);
  elsif p_action = 'unblock' then
    delete from public.hyperpop_user_blocks
    where blocker_id = v_me and blocked_id = v_target;
    return jsonb_build_object('ok', true, 'action', p_action);
  end if;

  return jsonb_build_object('ok', false, 'error', 'Unknown profile action.');
end;
$function$;

revoke all on function public.hyperpop_profile_relationship(uuid, text) from public;
revoke all on function public.hyperpop_profile_action(uuid, text, text) from public;
grant execute on function public.hyperpop_profile_relationship(uuid, text) to anon, authenticated;
grant execute on function public.hyperpop_profile_action(uuid, text, text) to anon, authenticated;

revoke all on function public.hyperpop_public_profile(text) from public;
grant execute on function public.hyperpop_public_profile(text) to anon, authenticated;
